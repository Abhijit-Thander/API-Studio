import { Plus, X } from "lucide-react";
import type { Method } from "../../data/mock";
import MethodBadge from "../Ui/MethodBadge";
import type { KeyValue } from "./KeyValueTable";
import type { AuthType } from "./AuthPanel";

export interface RequestTab {
  id: string;
  name: string;
  method: Method;
  url: string;
  params: KeyValue[];
  headers: KeyValue[];
  body: string;
  authType: AuthType;
  token: string;
}

interface Props {
  tabs: RequestTab[];
  activeId: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onAdd: () => void;
}

export default function RequestTabs({
  tabs,
  activeId,
  onSelect,
  onClose,
  onAdd,
}: Props) {
  return (
    <div className="flex h-10 shrink-0 items-stretch overflow-x-auto border-b border-line bg-surface">
      {tabs.map((t) => {
        const active = t.id === activeId;
        return (
          <div
            key={t.id}
            onClick={() => onSelect(t.id)}
            className={`group flex w-44 shrink-0 cursor-pointer items-center gap-2 border-r border-line border-t-2 px-3 ${
              active
                ? "border-t-brand bg-bg text-fg"
                : "border-t-transparent text-muted hover:text-fg"
            }`}
          >
            <MethodBadge method={t.method} />
            <span className="flex-1 truncate">{t.name}</span>
            {tabs.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClose(t.id);
                }}
                aria-label="Close tab"
                className="rounded p-0.5 opacity-0 hover:bg-surface-2 group-hover:opacity-100"
              >
                <X size={12} />
              </button>
            )}
          </div>
        );
      })}

      <button
        onClick={onAdd}
        aria-label="New tab"
        className="grid w-10 shrink-0 place-items-center text-muted hover:bg-surface-2 hover:text-fg"
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
