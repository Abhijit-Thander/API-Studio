import type { KeyValue } from "../components/request/KeyValueTable";

export type Vars = Record<string, string>;

/** Replace {{name}} with env values. Unknown variables are left as-is. */
export function interpolate(text: string, vars: Vars): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? vars[name] : match,
  );
}

/** Final URL = interpolated base URL + enabled params as query string */
export function buildUrl(url: string, params: KeyValue[], vars: Vars): string {
  const base = interpolate(url.trim(), vars);
  if (!base) return "";

  const qs = new URLSearchParams();
  for (const p of params) {
    if (p.enabled && p.key) {
      qs.append(interpolate(p.key, vars), interpolate(p.value, vars));
    }
  }
  const query = qs.toString();
  if (!query) return base;
  return base + (base.includes("?") ? "&" : "?") + query;
}
