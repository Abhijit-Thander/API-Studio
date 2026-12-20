import { Loader2, Send } from "lucide-react";
import type { Method } from "../../data/mock";
import MethodSelect from "./MethodSelect";
import SaveButton from "./SaveButton";

interface Props {
  method: Method;
  url: string;
  loading: boolean;
  onMethod: (m: Method) => void;
  onUrl: (u: string) => void;
  onSend: () => void;
  onCancel: () => void;
}

export default function UrlBar({
  method,
  url,
  loading,
  onMethod,
  onUrl,
  onSend,
  onCancel,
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
        onClick={loading ? onCancel : onSend}
        className={`flex h-10 w-28 items-center justify-center gap-2 rounded-lg font-semibold ${
          loading
            ? "border border-brand text-brand hover:bg-brand/10"
            : "bg-brand text-white hover:brightness-110"
        }`}
      >
        {loading ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <Send size={14} />
        )}
        {loading ? "Cancel" : "Send"}
      </button>

      {/* <button className="flex h-10 items-center gap-2 rounded-lg border border-line px-4 text-muted hover:border-muted hover:text-fg"> */}
        {/* <Save size={14} /> */}
        <SaveButton />
      {/* </button> */}
    </div>
  );
}
