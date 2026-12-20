import { Trash2 } from "lucide-react";
import { useStudio } from "../../store/useStudio";
import MethodBadge from "../Ui/MethodBadge";

function timeAgo(at: number) {
  const s = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function shortUrl(url: string) {
  try {
    const u = new URL(url);
    return u.pathname === "/" ? u.host : u.pathname + u.search;
  } catch {
    return url || "(no URL)";
  }
}

export default function HistoryList() {
  const history = useStudio((s) => s.history);
  const open = useStudio((s) => s.openFromHistory);
  const clear = useStudio((s) => s.clearHistory);

  if (history.length === 0) {
    return (
      <p className="ml-3 border-l border-line px-3 py-2 text-muted">
        No requests yet. Hit Send and they will show up here.
      </p>
    );
  }

  return (
    <div className="ml-3 border-l border-line pl-1">
      <div className="flex justify-end px-2 py-1">
        <button
          onClick={clear}
          className="flex items-center gap-1 text-[11px] text-muted hover:text-brand"
        >
          <Trash2 size={11} />
          Clear
        </button>
      </div>

      {history.map((h) => {
        const failed = h.status === undefined || h.status >= 400;
        return (
          <button
            key={h.id}
            onClick={() => open(h)}
            title={h.url}
            className="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left hover:bg-surface-2"
          >
            <MethodBadge method={h.method} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-[12px]">
                {shortUrl(h.url)}
              </p>
              <p className="text-[11px] text-muted">
                {timeAgo(h.at)}
                {h.timeMs !== undefined && ` · ${h.timeMs} ms`}
              </p>
            </div>
            <span
              className={`shrink-0 text-[11px] font-semibold ${
                failed ? "text-brand" : "text-muted"
              }`}
            >
              {h.status ?? "ERR"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
