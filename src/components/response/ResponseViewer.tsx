import { useState } from "react";
import { AlertTriangle, Check, Copy, Loader2, Send } from "lucide-react";
import type { ApiResponse } from "../../lib/http";
import { useStudio } from "../../store/useStudio";
import StatusBadge from "../Ui/StatusBadge";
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

function SimpleTable({
  head,
  rows,
  empty,
}: {
  head: string[];
  rows: string[][];
  empty: string;
}) {
  const cols = {
    gridTemplateColumns: `repeat(${head.length}, minmax(0, 1fr))`,
  };
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <div
        className="grid border-b border-line bg-bg text-[11px] uppercase tracking-wider text-muted"
        style={cols}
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
      {rows.length === 0 && <p className="px-2.5 py-3 text-muted">{empty}</p>}
      {rows.map((r, i) => (
        <div
          key={i}
          className="grid border-b border-line font-mono text-[13px] last:border-b-0"
          style={cols}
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

function Placeholder({ loading }: { loading?: boolean }) {
  return (
    <div className="grid flex-1 place-items-center p-6 text-center">
      <div className="space-y-2">
        <div className="mx-auto grid h-10 w-10 place-items-center rounded-full border border-line text-muted">
          {loading ? (
            <Loader2 size={18} className="animate-spin text-brand" />
          ) : (
            <Send size={16} />
          )}
        </div>
        <p className="font-medium">
          {loading ? "Sending request..." : "No response yet"}
        </p>
        {!loading && (
          <p className="text-muted">
            Enter a URL and hit Send to see the response.
          </p>
        )}
      </div>
    </div>
  );
}

function ResponseBody({ res }: { res: ApiResponse }) {
  const [tab, setTab] = useState("body");
  const [view, setView] = useState<View>("pretty");
  const [copied, setCopied] = useState(false);

  const hasBody = res.kind !== "empty";
  const pretty =
    res.kind === "json" ? JSON.stringify(res.body, null, 2) : res.text;
  const raw = res.text; // exactly what the server sent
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
      <div className="relative px-3">
        <Tabs items={tabs} active={tab} onChange={setTab} />

        <div className="absolute right-3 top-0 flex h-9 items-center gap-4 text-[12px]">
          <StatusBadge status={res.status} text={res.statusText} />
          <span className="text-muted">
            Time: <span className="font-medium text-fg">{res.timeMs} ms</span>
          </span>
          <span className="text-muted">
            Size: <span className="font-medium text-fg">{res.size}</span>
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
        {tab === "body" && (
          <>
            <div className="flex items-center justify-between">
              {res.kind === "json" ? (
                <Segmented value={view} onChange={setView} />
              ) : (
                <span />
              )}
              <button
                onClick={copy}
                disabled={!hasBody}
                className="flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-muted hover:border-muted hover:text-fg disabled:opacity-40"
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
              {!hasBody ? (
                <p className="text-muted">This response has no body.</p>
              ) : res.kind === "json" && view === "pretty" ? (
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
              empty="Browsers don't expose Set-Cookie headers to JavaScript, so cookies can't be shown here."
            />
          </div>
        )}

        {tab === "headers" && (
          <div className="overflow-auto">
            <SimpleTable
              head={["Key", "Value"]}
              rows={res.headers}
              empty="No headers."
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="grid flex-1 place-items-center p-6 text-center">
      <div className="max-w-md space-y-2">
        <div className="mx-auto grid h-10 w-10 place-items-center rounded-full border border-brand text-brand">
          <AlertTriangle size={16} />
        </div>
        <p className="font-medium">Request failed</p>
        <p className="text-muted">{message}</p>
      </div>
    </div>
  );
}

export default function ResponseViewer() {
  // Select the raw value (undefined = idle). Don't build new objects inside the selector.
  const state = useStudio((s) => s.responses[s.activeId]);

  if (!state) return <Placeholder />;
  if (state.phase === "loading") return <Placeholder loading />;
  if (state.phase === "error") return <ErrorState message={state.message} />;
  return <ResponseBody res={state.data} />;
}
