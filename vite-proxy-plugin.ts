import type { Plugin } from "vite";

const MAX_BODY = 5 * 1024 * 1024; // 5 MB request body cap
const TIMEOUT_MS = 30_000;

interface ProxySpec {
  method: string;
  url: string;
  headers: [string, string][];
  body?: string;
}

function explain(e: unknown, target: URL): string {
  const err = e as Error & { cause?: { code?: string; message?: string } };
  const code = err.cause?.code;
  const hostPort = target.host;

  switch (code) {
    case "ECONNREFUSED":
      return `Connection refused by ${hostPort}. Nothing is listening on that port. Is the server running?`;
    case "ENOTFOUND":
      return `Could not resolve host "${target.hostname}". Check the URL spelling and your internet.`;
    case "ECONNRESET":
      return `The server at ${hostPort} closed the connection unexpectedly.`;
    case "ETIMEDOUT":
    case "UND_ERR_CONNECT_TIMEOUT":
      return `Connecting to ${hostPort} timed out.`;
    case "CERT_HAS_EXPIRED":
    case "DEPTH_ZERO_SELF_SIGNED_CERT":
    case "SELF_SIGNED_CERT_IN_CHAIN":
    case "UNABLE_TO_VERIFY_LEAF_SIGNATURE":
      return `TLS certificate problem (${code}). Self-signed certificate? Use http:// for local servers.`;
    default:
      return err.cause?.message ?? err.message ?? "Request failed.";
  }
}

export function apiProxy(): Plugin {
  return {
    name: "api-studio-proxy",
    configureServer(server) {
      server.middlewares.use("/__proxy", async (req, res) => {
        const send = (code: number, data: unknown) => {
          if (res.destroyed || res.writableEnded) return;
          res.statusCode = code;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(data));
        };

        if (req.method !== "POST") {
          send(405, { error: "Use POST" });
          return;
        }

        // If the browser cancels (Cancel button), cancel the upstream request too
        const controller = new AbortController();
        res.on("close", () => {
          if (!res.writableEnded) controller.abort();
        });
        let timedOut = false;
        const timer = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, TIMEOUT_MS);

        let target: URL | null = null;
        try {
          // Read the JSON spec sent by the client
          const chunks: Buffer[] = [];
          let size = 0;
          for await (const chunk of req) {
            size += (chunk as Buffer).length;
            if (size > MAX_BODY) {
              send(413, { error: "Request body is too large (max 5 MB)." });
              return;
            }
            chunks.push(chunk as Buffer);
          }
          const spec = JSON.parse(
            Buffer.concat(chunks).toString("utf8"),
          ) as ProxySpec;

          target = new URL(spec.url);
          if (target.protocol !== "http:" && target.protocol !== "https:") {
            send(400, { error: "Only http and https URLs are supported." });
            return;
          }

          const headers = new Headers();
          for (const [k, v] of spec.headers) headers.set(k, v);

          const started = performance.now();
          const upstream = await fetch(target, {
            method: spec.method,
            headers,
            body: spec.body,
            redirect: "follow",
            signal: controller.signal,
          });
          const buf = Buffer.from(await upstream.arrayBuffer());

          send(200, {
            status: upstream.status,
            statusText: upstream.statusText,
            timeMs: Math.round(performance.now() - started),
            headers: [...upstream.headers.entries()],
            setCookies: upstream.headers.getSetCookie(), // the browser can never see these
            bodyBase64: buf.toString("base64"),
          });
        } catch (e) {
          if (timedOut) {
            send(504, {
              error: "The server did not respond within 30 seconds.",
            });
          } else if (target) {
            send(502, { error: explain(e, target) });
          } else {
            send(400, { error: "Invalid proxy request." });
          }
        } finally {
          clearTimeout(timer);
        }
      });
    },
  };
}
