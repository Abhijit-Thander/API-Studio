import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { mockResponse as res } from "../../data/mockResponse";
import Tabs from "../Ui/Tabs";
import JsonView from "./JsonView";

type View = "pretty" | "raw";

function Segmented({
  value,
  onChange,
}: {
  value: View;
  onChange: (v: View) => void;
}) {
  return (
    <div className="flex rounded-md border border-line p-0.5">
      {(["pretty", "raw"] as View[]).map((v) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`h-6 rounded px-2.5 capitalize ${
            value === v ? "bg-brand text-white" : "text-muted hover:text-fg"
          }`}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

function SimpleTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <div
        className="grid border-b border-line bg-bg text-[11px] uppercase tracking-wider text-muted"
        style={{
          gridTemplateColumns: `repeat(${head.length}, minmax(0, 1fr))`,
        }}
      >
        {head.map((h, i) => (
          <span
            key={h}
            className={`px-2.5 py-1.5 ${i ? "border-l border-line" : ""}`}
          >
            {h}
          </span>
        ))}
      </div>
      {rows.map((r, i) => (
        <div
          key={i}
          className="grid border-b border-line font-mono text-[13px] last:border-b-0"
          style={{
            gridTemplateColumns: `repeat(${head.length}, minmax(0, 1fr))`,
          }}
        >
          {r.map((c, j) => (
            <span
              key={j}
              className={`truncate px-2.5 py-1.5 ${j ? "border-l border-line text-muted" : ""}`}
            >
              {c}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function ResponseViewer() {
  const [tab, setTab] = useState("body");
  const [view, setView] = useState<View>("pretty");
  const [copied, setCopied] = useState(false);

  const pretty = JSON.stringify(res.body, null, 2);
  const raw = JSON.stringify(res.body);
  const current = view === "pretty" ? pretty : raw;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked (non-secure context) */
    }
  };

  const tabs = [
    { id: "body", label: "Body" },
    { id: "cookies", label: "Cookies", count: res.cookies.length },
    { id: "headers", label: "Headers", count: res.headers.length },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Tabs + response meta */}
      <div className="relative px-3">
        <Tabs items={tabs} active={tab} onChange={setTab} />

        <div className="absolute right-3 top-0 flex h-9 items-center gap-4 text-[12px]">
          <span className="flex items-center gap-1.5 rounded-md border border-brand px-2 py-0.5 font-semibold text-brand">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            {res.status} {res.statusText}
          </span>
          <span className="text-muted">
            Time: <span className="font-medium text-fg">{res.timeMs} ms</span>
          </span>
          <span className="text-muted">
            Size: <span className="font-medium text-fg">{res.size}</span>
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
        {tab === "body" && (
          <>
            <div className="flex items-center justify-between">
              <Segmented value={view} onChange={setView} />
              <button
                onClick={copy}
                className="flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-muted hover:border-muted hover:text-fg"
              >
                {copied ? (
                  <Check size={13} className="text-brand" />
                ) : (
                  <Copy size={13} />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-line bg-bg p-3">
              {view === "pretty" ? (
                <JsonView text={pretty} />
              ) : (
                <pre className="whitespace-pre-wrap break-all font-mono text-[13px] leading-5 text-fg/80">
                  {raw}
                </pre>
              )}
            </div>
          </>
        )}

        {tab === "cookies" && (
          <div className="overflow-auto">
            <SimpleTable
              head={["Name", "Value", "Domain", "Path", "Expires"]}
              rows={res.cookies.map((c) => [
                c.name,
                c.value,
                c.domain,
                c.path,
                c.expires,
              ])}
            />
          </div>
        )}

        {tab === "headers" && (
          <div className="overflow-auto">
            <SimpleTable head={["Key", "Value"]} rows={res.headers} />
          </div>
        )}
      </div>
    </div>
  );
}
