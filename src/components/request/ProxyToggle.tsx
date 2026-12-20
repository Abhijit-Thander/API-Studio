import { useStudio } from "../../store/useStudio";

export default function ProxyToggle() {
  const on = useStudio((s) => s.useProxy);
  const setProxy = useStudio((s) => s.setProxy);

  return (
    <button
      onClick={() => setProxy(!on)}
      title={
        on
          ? "Requests go through the dev server: no CORS limits, cookies visible"
          : "Requests go straight from the browser: CORS rules apply"
      }
      className="flex items-center gap-2 text-[12px] text-muted hover:text-fg"
    >
      Proxy
      <span
        className={`relative h-4 w-7 rounded-full border transition-colors ${
          on ? "border-brand bg-brand" : "border-line bg-surface-2"
        }`}
      >
        <span
          className={`absolute top-px h-3 w-3 rounded-full transition-all ${
            on ? "left-3.25 bg-white" : "left-px bg-muted"
          }`}
        />
      </span>
    </button>
  );
}
