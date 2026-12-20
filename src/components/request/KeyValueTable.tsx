import { Trash2 } from "lucide-react";

export interface KeyValue {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export const emptyRow = (): KeyValue => ({
  id: crypto.randomUUID(),
  key: "",
  value: "",
  enabled: true,
});

/** Helper to build rows with a trailing empty row (needed for the "add new" UX) */
export const rowsFrom = (pairs: [string, string][]): KeyValue[] => [
  ...pairs.map(([key, value]) => ({ ...emptyRow(), key, value })),
  emptyRow(),
];

export const activeCount = (rows: KeyValue[]) =>
  rows.filter((r) => r.enabled && r.key).length;

interface Props {
  rows: KeyValue[];
  onChange: (rows: KeyValue[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}

export default function KeyValueTable({
  rows,
  onChange,
  keyPlaceholder = "Key",
  valuePlaceholder = "Value",
}: Props) {
  // Always keep one empty row at the bottom
  const commit = (next: KeyValue[]) => {
    const last = next[next.length - 1];
    onChange(last && (last.key || last.value) ? [...next, emptyRow()] : next);
  };

  const update = (id: string, patch: Partial<KeyValue>) =>
    commit(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const remove = (id: string) => commit(rows.filter((r) => r.id !== id));

  const input =
    "h-8 w-full bg-transparent px-2.5 font-mono text-[13px] outline-none placeholder:text-muted focus:bg-surface-2";

  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <div className="grid grid-cols-[32px_1fr_1fr_32px] border-b border-line bg-surface text-[11px] uppercase tracking-wider text-muted">
        <span />
        <span className="border-l border-line px-2.5 py-1.5">Key</span>
        <span className="border-l border-line px-2.5 py-1.5">Value</span>
        <span />
      </div>

      {rows.map((r, i) => {
        const isTrailing = i === rows.length - 1 && !r.key && !r.value;
        return (
          <div
            key={r.id}
            className={`grid grid-cols-[32px_1fr_1fr_32px] items-center border-b border-line last:border-b-0 ${
              r.enabled ? "" : "opacity-50"
            }`}
          >
            <div className="grid place-items-center">
              {!isTrailing && (
                <input
                  type="checkbox"
                  checked={r.enabled}
                  onChange={(e) => update(r.id, { enabled: e.target.checked })}
                  className="h-3.5 w-3.5 cursor-pointer accent-brand"
                />
              )}
            </div>
            <input
              value={r.key}
              onChange={(e) => update(r.id, { key: e.target.value })}
              placeholder={keyPlaceholder}
              spellCheck={false}
              className={`${input} border-l border-line`}
            />
            <input
              value={r.value}
              onChange={(e) => update(r.id, { value: e.target.value })}
              placeholder={valuePlaceholder}
              spellCheck={false}
              className={`${input} border-l border-line`}
            />
            <div className="grid place-items-center">
              {!isTrailing && (
                <button
                  onClick={() => remove(r.id)}
                  aria-label="Delete row"
                  className="rounded p-1 text-muted hover:bg-surface-2 hover:text-brand"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
