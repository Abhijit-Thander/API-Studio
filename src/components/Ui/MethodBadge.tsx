import type { Method } from "../../data/mock";

export const methodColor: Record<Method, string> = {
  GET: "text-get",
  POST: "text-brand",
  PUT: "text-fg/70",
  PATCH: "text-patch",
  DELETE: "text-brand/70 line-through decoration-1",
};

export default function MethodBadge({ method }: { method: Method }) {
  return (
    <span
      className={`w-9 shrink-0 text-[10px] font-semibold ${methodColor[method]}`}
    >
      {method === "DELETE" ? "DEL" : method}
    </span>
  );
}
