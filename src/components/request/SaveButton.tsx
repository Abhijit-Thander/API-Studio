import { useRef, useState } from "react";
import { Check, Save } from "lucide-react";
import { useClickOutside } from "../../hooks/useClickOutside";
import { isSaved, useStudio } from "../../store/useStudio";

export default function SaveButton() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [folderId, setFolderId] = useState("");
  const [justSaved, setJustSaved] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const collections = useStudio((s) => s.collections);
  const saved = useStudio((s) => isSaved(s.collections, s.activeId));
  const tabName = useStudio(
    (s) => s.tabs.find((t) => t.id === s.activeId)?.name ?? "",
  );
  const saveActive = useStudio((s) => s.saveActive);

  useClickOutside(ref, () => setOpen(false));

  const folders = collections.flatMap((c) =>
    c.folders.map((f) => ({ id: f.id, label: `${c.name} / ${f.name}` })),
  );

  const flash = () => {
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1500);
  };

  const onClick = () => {
    if (saved) {
      // Already in a collection: just overwrite it
      saveActive(tabName);
      flash();
      return;
    }
    setName(tabName === "Untitled Request" ? "" : tabName);
    setFolderId(folders[0]?.id ?? "");
    setOpen((o) => !o);
  };

  const confirm = () => {
    if (!name.trim() || !folderId) return;
    saveActive(name, folderId);
    setOpen(false);
    flash();
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={onClick}
        className="flex h-10 items-center gap-2 rounded-lg border border-line px-4 text-muted hover:border-muted hover:text-fg"
      >
        {justSaved ? (
          <Check size={14} className="text-brand" />
        ) : (
          <Save size={14} />
        )}
        {justSaved ? "Saved" : "Save"}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-1.5 w-72 space-y-3 rounded-lg border border-line bg-surface p-3">
          <label className="block">
            <span className="mb-1 block text-[11px] uppercase tracking-wider text-muted">
              Request name
            </span>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && confirm()}
              placeholder="e.g. Get user by id"
              className="h-9 w-full rounded-lg border border-line bg-bg px-2.5 outline-none placeholder:text-muted focus:border-brand"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] uppercase tracking-wider text-muted">
              Save to
            </span>
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="h-9 w-full rounded-lg border border-line bg-bg px-2.5 outline-none focus:border-brand"
            >
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>

          <button
            onClick={confirm}
            disabled={!name.trim() || !folderId}
            className="h-9 w-full rounded-lg bg-brand font-semibold text-white hover:brightness-110 disabled:opacity-40"
          >
            Save request
          </button>
        </div>
      )}
    </div>
  );
}
