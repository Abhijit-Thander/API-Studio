import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Method } from "../../data/mock";
import { methodColor } from "../Ui/MethodBadge";

const methods: Method[] = ["GET", "POST", "PUT", "PATCH", "DELETE"];

interface Props {
  value: Method;
  onChange: (m: Method) => void;
}

export default function MethodSelect({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative h-full">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-full w-28 items-center justify-between gap-2 border-r border-line px-3 font-semibold hover:bg-surface-2"
      >
        <span className={methodColor[value]}>{value}</span>
        <ChevronDown size={14} className="text-muted" />
      </button>

      {open && (
        <ul className="absolute left-0 top-full z-20 mt-1.5 w-36 rounded-lg border border-line bg-surface p-1">
          {methods.map((m) => (
            <li key={m}>
              <button
                onClick={() => {
                  onChange(m);
                  setOpen(false);
                }}
                className={`flex h-8 w-full items-center rounded-md px-2.5 text-left font-semibold hover:bg-surface-2 ${
                  m === value ? "bg-surface-2" : ""
                }`}
              >
                <span className={methodColor[m]}>{m}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
