import { ChevronDown, Moon, Search, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#F505AA" />
        <path d="M9 7l8 5-8 5V7z" fill="#fff" />
      </svg>
      <span className="text-sm font-semibold tracking-tight">API Studio</span>
    </div>
  );
}

export default function TopBar() {
  const { theme, toggle } = useTheme();

  return (
    <header className="flex h-12 shrink-0 items-center gap-4 border-b border-line bg-bg px-3">
      <Logo />

      <div className="h-5 w-px bg-line" />

      <button className="flex items-center gap-1.5 rounded-md px-2 py-1 text-muted hover:bg-surface-2 hover:text-fg">
        My Workspace
        <ChevronDown size={14} />
      </button>

      {/* Search */}
      <div className="mx-auto flex h-8 w-full max-w-md items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-muted focus-within:border-brand">
        <Search size={14} />
        <input
          placeholder="Search collections, requests..."
          className="flex-1 bg-transparent text-fg outline-none placeholder:text-muted"
        />
        <kbd className="rounded border border-line px-1.5 text-[10px]">⌘K</kbd>
      </div>

      {/* Environment */}
      <button className="flex h-8 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 hover:border-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-brand" />
        Production
        <ChevronDown size={14} className="text-muted" />
      </button>

      <button
        onClick={toggle}
        aria-label="Toggle theme"
        className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
      >
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="grid h-7 w-7 place-items-center rounded-full border border-line bg-surface-2 text-[11px] font-medium">
        AB
      </div>
    </header>
  );
}
