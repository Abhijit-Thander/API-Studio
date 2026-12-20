import { useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { envVars, environments } from "../../data/mock";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useStudio } from "../../store/useStudio";

export default function EnvSelect() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const env = useStudio((s) => s.activeEnv);
  const setEnv = useStudio((s) => s.setEnv);

  useClickOutside(ref, () => setOpen(false));

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 hover:border-muted"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-brand" />
        {env}
        <ChevronDown size={14} className="text-muted" />
      </button>

      {open && (
        <ul className="absolute right-0 top-full z-30 mt-1.5 w-64 rounded-lg border border-line bg-surface p-1">
          {environments.map((e) => (
            <li key={e}>
              <button
                onClick={() => {
                  setEnv(e);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left hover:bg-surface-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{e}</p>
                  <p className="truncate font-mono text-[11px] text-muted">
                    {envVars[e].baseUrl}
                  </p>
                </div>
                {e === env && <Check size={14} className="text-brand" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
