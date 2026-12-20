import type { Method } from "../data/mock";
import type { AuthType } from "../components/request/AuthPanel";
import type { KeyValue } from "../components/request/KeyValueTable";
import { buildUrl, interpolate, type Vars } from "./request";

export interface Cookie {
  name: string;
  value: string;
  domain: string;
  path: string;
  expires: string;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  timeMs: number;
  size: string;
  headers: [string, string][];
  cookies: Cookie[];
  kind: "json" | "text" | "empty";
  body: unknown; // parsed JSON (only when kind === "json")
  text: string; // exact text received
}

/** Errors with a message that is safe to show to the user */
export class RequestError extends Error {}

interface Input {
  method: Method;
  url: string;
  params: KeyValue[];
  headers: KeyValue[];
  body: string;
  authType: AuthType;
  token: string;
  vars: Vars;
  viaProxy: boolean;
  signal: AbortSignal;
}

interface ProxyEnvelope {
  status: number;
  statusText: string;
  timeMs: number;
  headers: [string, string][];
  setCookies: string[];
  bodyBase64: string;
  error?: string;
}

const formatSize = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;

function parseSetCookie(raw: string, host: string): Cookie {
  const [pair, ...attrs] = raw.split(";").map((s) => s.trim());
  const eq = pair.indexOf("=");
  const cookie: Cookie = {
    name: eq === -1 ? pair : pair.slice(0, eq),
    value: eq === -1 ? "" : pair.slice(eq + 1),
    domain: host,
    path: "/",
    expires: "Session",
  };
  let maxAge: string | undefined;

  for (const a of attrs) {
    const [k, ...rest] = a.split("=");
    const v = rest.join("=");
    switch (k.toLowerCase()) {
      case "domain":
        cookie.domain = v;
        break;
      case "path":
        cookie.path = v;
        break;
      case "expires":
        cookie.expires = v;
        break;
      case "max-age":
        maxAge = v;
        break;
    }
  }
  if (maxAge) cookie.expires = `Max-Age ${maxAge}s`;
  return cookie;
}

/** Shared by both modes: decode bytes, detect JSON, format size */
function finish(args: {
  status: number;
  statusText: string;
  timeMs: number;
  headers: [string, string][];
  cookies: Cookie[];
  bytes: Uint8Array;
}): ApiResponse {
  const { bytes, headers } = args;
  const text = new TextDecoder().decode(bytes);
  const contentType =
    headers.find(([k]) => k.toLowerCase() === "content-type")?.[1] ?? "";

  let kind: ApiResponse["kind"] = text ? "text" : "empty";
  let parsed: unknown = null;
  if (text && (contentType.includes("json") || /^\s*[[{]/.test(text))) {
    try {
      parsed = JSON.parse(text);
      kind = "json";
    } catch {
      /* not valid JSON, keep as text */
    }
  }

  return {
    status: args.status,
    statusText: args.statusText,
    timeMs: args.timeMs,
    size: formatSize(bytes.byteLength),
    headers,
    cookies: args.cookies,
    kind,
    body: parsed,
    text,
  };
}

async function sendDirect(
  target: URL,
  method: Method,
  headers: Headers,
  body: string | undefined,
  signal: AbortSignal,
): Promise<ApiResponse> {
  const started = performance.now();
  let res: Response;
  try {
    res = await fetch(target, { method, headers, body, signal });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new RequestError(
      "Could not reach the server. Browsers don't say why, so it could be the URL, your internet, " +
        "mixed content, or CORS. Turn Proxy on to see the real reason.",
    );
  }
  const buf = await res.arrayBuffer();

  return finish({
    status: res.status,
    statusText: res.statusText,
    timeMs: Math.round(performance.now() - started),
    headers: [...res.headers.entries()],
    cookies: [], // browsers never expose Set-Cookie to JS
    bytes: new Uint8Array(buf),
  });
}

async function sendProxied(
  target: URL,
  method: Method,
  headers: Headers,
  body: string | undefined,
  signal: AbortSignal,
): Promise<ApiResponse> {
  let r: Response;
  try {
    r = await fetch("/__proxy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        method,
        url: target.toString(),
        headers: [...headers.entries()],
        body,
      }),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new RequestError(
      "Proxy is not reachable. Is the dev server running?",
    );
  }

  // In a production build there is no proxy: the server answers with HTML instead
  if (!(r.headers.get("content-type") ?? "").includes("application/json")) {
    throw new RequestError(
      "The proxy is only available when running `npm run dev`. Turn Proxy off to send directly.",
    );
  }

  let data: ProxyEnvelope;
  try {
    data = (await r.json()) as ProxyEnvelope;
  } catch {
    throw new RequestError("The proxy returned an invalid response.");
  }
  if (!r.ok) throw new RequestError(data.error ?? "Proxy error.");

  const bin = atob(data.bodyBase64);
  const bytes = new Uint8Array(bin.length);
  for (let n = 0; n < bin.length; n++) bytes[n] = bin.charCodeAt(n);

  return finish({
    status: data.status,
    statusText: data.statusText,
    timeMs: data.timeMs, // measured on the server, so it excludes proxy overhead
    headers: data.headers,
    cookies: data.setCookies.map((c) => parseSetCookie(c, target.hostname)),
    bytes,
  });
}

export async function sendRequest(i: Input): Promise<ApiResponse> {
  // 1. URL
  let url = buildUrl(i.url, i.params, i.vars);
  if (!url) throw new RequestError("Enter a URL first.");

  const unresolved = url.match(/\{\{\s*\w+\s*\}\}/);
  if (unresolved) {
    throw new RequestError(
      `Variable ${unresolved[0]} is not defined in the selected environment.`,
    );
  }

  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(url)) {
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])/i.test(url);
    url = (isLocal ? "http://" : "https://") + url;
  }

  let target: URL;
  try {
    target = new URL(url);
  } catch {
    throw new RequestError(`Invalid URL: ${url}`);
  }
  if (target.protocol !== "http:" && target.protocol !== "https:") {
    throw new RequestError("Only http and https URLs are supported.");
  }

  // 2. Headers (enabled rows + auth)
  const headers = new Headers();
  for (const h of i.headers) {
    if (!h.enabled || !h.key.trim()) continue;
    try {
      headers.set(
        interpolate(h.key.trim(), i.vars),
        interpolate(h.value, i.vars),
      );
    } catch {
      throw new RequestError(`Invalid header: "${h.key}"`);
    }
  }

  const token = interpolate(i.token, i.vars).trim();
  if (i.authType === "bearer" && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // 3. Body (a GET must not have one)
  let body: string | undefined;
  if (i.method !== "GET" && i.body.trim()) {
    body = interpolate(i.body, i.vars);
    if (!headers.has("Content-Type"))
      headers.set("Content-Type", "application/json");
  }

  // 4. Fire
  return i.viaProxy
    ? sendProxied(target, i.method, headers, body, i.signal)
    : sendDirect(target, i.method, headers, body, i.signal);
}
