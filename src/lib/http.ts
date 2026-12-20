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
  signal: AbortSignal;
}

const formatSize = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;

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

  // 3. Body (fetch throws if a GET has a body)
  let body: string | undefined;
  if (i.method !== "GET" && i.body.trim()) {
    body = interpolate(i.body, i.vars);
    if (!headers.has("Content-Type"))
      headers.set("Content-Type", "application/json");
  }

  // 4. Fire
  const started = performance.now();
  let res: Response;
  try {
    res = await fetch(target, {
      method: i.method,
      headers,
      body,
      signal: i.signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new RequestError(
      "Could not reach the server. Browsers don't say why, so check: the URL, your internet, " +
        "mixed content (https page calling http), and CORS (the API must allow requests from this origin).",
    );
  }

  const buf = await res.arrayBuffer();
  const timeMs = Math.round(performance.now() - started);
  const text = new TextDecoder().decode(buf);

  // 5. Parse body
  const contentType = res.headers.get("content-type") ?? "";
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
    status: res.status,
    statusText: res.statusText,
    timeMs,
    size: formatSize(buf.byteLength),
    headers: [...res.headers.entries()],
    cookies: [], // browsers never expose Set-Cookie to JS
    kind,
    body: parsed,
    text,
  };
}
