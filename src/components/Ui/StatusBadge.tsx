import { AlertTriangle, CheckCircle2 } from "lucide-react";

export default function StatusBadge({
  status,
  text,
}: {
  status: number;
  text: string;
}) {
  const isError = status >= 400;
  return (
    <span
      className={`flex items-center gap-1.5 rounded-md border border-brand px-2 py-0.5 font-semibold ${
        isError ? "bg-brand text-white" : "text-brand"
      }`}
    >
      {isError ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
      {status} {text}
    </span>
  );
}
