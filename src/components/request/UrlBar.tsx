import { Save, Send } from "lucide-react";
import type { Method } from "../../data/mock";
import MethodSelect from "./MethodSelect";

interface Props {
  method: Method;
  url: string;
  onMethod: (m: Method) => void;
  onUrl: (u: string) => void;
  onSend: () => void;
}

export default function UrlBar({
  method,
  url,
  onMethod,
  onUrl,
  onSend,
}: Props) {
  return (
    <div className="flex gap-2 p-3">
      <div className="flex h-10 flex-1 items-center rounded-lg border border-line bg-surface focus-within:border-brand">
        <MethodSelect value={method} onChange={onMethod} />
        <input
          value={url}
          onChange={(e) => onUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSend()}
          placeholder="Enter request URL"
          spellCheck={false}
          className="h-full flex-1 bg-transparent px-3 font-mono text-[13px] outline-none placeholder:text-muted"
        />
      </div>

      <button
        onClick={onSend}
        className="flex h-10 items-center gap-2 rounded-lg bg-brand px-5 font-semibold text-white hover:brightness-110"
      >
        <Send size={14} />
        Send
      </button>

      <button className="flex h-10 items-center gap-2 rounded-lg border border-line px-4 text-muted hover:border-muted hover:text-fg">
        <Save size={14} />
        Save
      </button>
    </div>
  );
}
