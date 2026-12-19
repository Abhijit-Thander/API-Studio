import { Plus } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="flex w-62.5 shrink-0 flex-col border-r border-line bg-surface">
      <div className="p-3">
        <button className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand font-medium text-white hover:brightness-110">
          <Plus size={16} />
          New Request
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 text-muted">
        {/* Step 3: Collections, History, Environments */}
        <p className="px-2 py-1 text-[11px] uppercase tracking-wider">
          Collections
        </p>
      </nav>

      <div className="border-t border-line p-2 text-muted">
        {/* Step 3: Settings */}
        <p className="px-2 py-1">Settings</p>
      </div>
    </aside>
  );
}
