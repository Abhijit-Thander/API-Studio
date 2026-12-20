import type { ReactNode } from "react";

// 1: string (with optional ":" => it's a key)  2: key colon  3: boolean/null  4: number
const TOKEN =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

function highlightLine(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;

  for (const m of line.matchAll(TOKEN)) {
    const idx = m.index ?? 0;
    if (idx > last) {
      out.push(
        <span key={`p${last}`} className="text-fg/60">
          {line.slice(last, idx)}
        </span>,
      );
    }

    const [full, str, colon, lit, num] = m;
    if (str && colon) {
      out.push(
        <span key={idx}>
          <span className="text-fg">{str}</span>
          <span className="text-fg/60">{colon}</span>
        </span>,
      );
    } else if (str) {
      out.push(
        <span key={idx} className="text-brand">
          {str}
        </span>,
      );
    } else if (lit || num) {
      out.push(
        <span key={idx} className="text-muted">
          {full}
        </span>,
      );
    }
    last = idx + full.length;
  }

  if (last < line.length) {
    out.push(
      <span key={`p${last}`} className="text-fg/60">
        {line.slice(last)}
      </span>,
    );
  }
  return out;
}

export default function JsonView({ text }: { text: string }) {
  const lines = text.split("\n");

  return (
    <div className="flex font-mono text-[13px] leading-5">
      <div className="select-none pr-3 text-right text-muted/60">
        {lines.map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <pre className="flex-1">
        {lines.map((l, i) => (
          <div key={i} className="whitespace-pre">
            {highlightLine(l) || "\u00A0"}
          </div>
        ))}
      </pre>
    </div>
  );
}
