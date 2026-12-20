import { useMemo, useRef } from "react";
import { Wand2 } from "lucide-react";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

const LINE_H = 20; // keep in sync with leading-5

export default function BodyEditor({ value, onChange }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const lines = value.split("\n").length;

  const error = useMemo(() => {
    if (!value.trim()) return null;
    try {
      JSON.parse(value);
      return null;
    } catch (e) {
      return (e as Error).message;
    }
  }, [value]);

  const format = () => {
    try {
      onChange(JSON.stringify(JSON.parse(value), null, 2));
    } catch {
      /* invalid JSON, status label already shows it */
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const t = e.currentTarget;
    const { selectionStart: s, selectionEnd: end } = t;
    onChange(value.slice(0, s) + "  " + value.slice(end));
    requestAnimationFrame(() => {
      t.selectionStart = t.selectionEnd = s + 2;
    });
  };

  return (
    <div className="flex h-full min-h-[160px] flex-col gap-2">
      <div className="flex items-center gap-3">
        <span className="rounded border border-line px-1.5 py-0.5 text-[11px] font-medium">
          JSON
        </span>
        {value.trim() &&
          (error ? (
            <span className="truncate text-[12px] text-brand">
              Invalid JSON: {error}
            </span>
          ) : (
            <span className="text-[12px] text-muted">Valid JSON</span>
          ))}
        <button
          onClick={format}
          disabled={!!error || !value.trim()}
          className="ml-auto flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-muted hover:border-muted hover:text-fg disabled:opacity-40 disabled:hover:border-line disabled:hover:text-muted"
        >
          <Wand2 size={13} />
          Beautify
        </button>
      </div>

      <div
        onClick={() => ref.current?.focus()}
        className="flex-1 overflow-auto rounded-lg border border-line bg-surface font-mono text-[13px] leading-5 focus-within:border-brand"
      >
        <div className="flex">
          {/* Line numbers */}
          <div className="select-none py-3 pl-3 pr-2 text-right text-muted">
            {Array.from({ length: lines }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>

          <textarea
            ref={ref}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            wrap="off"
            spellCheck={false}
            placeholder='{ "name": "Abhi" }'
            style={{ height: lines * LINE_H + 24 }}
            className="min-w-0 flex-1 resize-none overflow-y-hidden overflow-x-auto whitespace-pre bg-transparent py-3 pr-3 outline-none placeholder:text-muted"
          />
        </div>
      </div>
    </div>
  );
}
