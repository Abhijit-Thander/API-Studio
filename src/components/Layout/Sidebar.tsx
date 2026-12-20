// import { useEffect, useState } from "react";
// import HistoryList from "./HistoryList";
// import {
//   ChevronRight,
//   Clock,
//   Folder,
//   FolderOpen,
//   Globe,
//   Layers,
//   Plus,
//   Settings,
//   type LucideIcon,
// } from "lucide-react";
// import { environments } from "../../data/mock";
// import MethodBadge from "../Ui/MethodBadge";
// import { useStudio } from "../../store/useStudio";

// const collections = useStudio((s) => s.collections);

// type Nav = "collections" | "history" | "environments" | "settings";

// function NavItem(props: {
//   icon: LucideIcon;
//   label: string;
//   active?: boolean;
//   open?: boolean; // undefined = not expandable
//   onClick: () => void;
// }) {
//   const { icon: Icon, label, active, open, onClick } = props;
//   return (
//     <button
//       onClick={onClick}
//       className={`relative flex h-8 w-full items-center gap-2 rounded-md px-2 text-left transition-colors ${
//         active
//           ? "bg-surface-2 text-fg"
//           : "text-muted hover:bg-surface-2 hover:text-fg"
//       }`}
//     >
//       {active && (
//         <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand" />
//       )}
//       <Icon size={15} className={active ? "text-brand" : ""} />
//       <span className="flex-1 truncate">{label}</span>
//       {open !== undefined && (
//         <ChevronRight
//           size={14}
//           className={`transition-transform ${open ? "rotate-90" : ""}`}
//         />
//       )}
//     </button>
//   );
// }

// export default function Sidebar() {
//   const [nav, setNav] = useState<Nav>("collections");
//   // const [activeRequest, setActiveRequest] = useState("r1");
//   const [openIds, setOpenIds] = useState<Set<string>>(new Set(["c1", "f1"]));
//   // const [activeEnv, setActiveEnv] = useState("Local");

//   const activeRequest = useStudio((s) => s.activeId);
//   const openSaved = useStudio((s) => s.openSaved);
//   const activeEnv = useStudio((s) => s.activeEnv);
//   const setEnv = useStudio((s) => s.setEnv);
//   const addTab = useStudio((s) => s.addTab);

//   const toggle = (id: string) =>
//     setOpenIds((prev) => {
//       const next = new Set(prev);
//       next.has(id) ? next.delete(id) : next.add(id);
//       return next;
//     });

//   const collectionsOpen = openIds.has("collections");
//   const envsOpen = openIds.has("environments");

//   return (
//     <aside className="flex w-62.5 shrink-0 flex-col border-r border-line bg-surface">
//       <div className="p-3">
//         <button
//           onClick={addTab}
//           className="flex h-9 w-full items-center cursor-pointer justify-center gap-2 rounded-lg bg-brand font-medium text-white active:scale-96 transition-transform duration-150 hover:brightness-110"
//         >
//           <Plus size={16} />
//           New Request
//         </button>
//       </div>

//       <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-2">
//         {/* Collections */}
//         <NavItem
//           icon={Layers}
//           label="Collections"
//           active={nav === "collections"}
//           open={collectionsOpen}
//           onClick={() => {
//             setNav("collections");
//             toggle("collections");
//           }}
//         />

//         {collectionsOpen && (
//           <div className="ml-3 border-l border-line pl-1">
//             {collections.map((c) => (
//               <div key={c.id}>
//                 <button
//                   onClick={() => toggle(c.id)}
//                   className="flex h-7 w-full items-center gap-1.5 rounded-md px-2 text-left text-fg hover:bg-surface-2"
//                 >
//                   <ChevronRight
//                     size={12}
//                     className={`text-muted transition-transform ${
//                       openIds.has(c.id) ? "rotate-90" : ""
//                     }`}
//                   />
//                   <span className="truncate font-medium">{c.name}</span>
//                 </button>

//                 {openIds.has(c.id) &&
//                   c.folders.map((f) => (
//                     <div key={f.id} className="ml-3">
//                       <button
//                         onClick={() => toggle(f.id)}
//                         className="flex h-7 w-full items-center gap-1.5 rounded-md px-2 text-left text-muted hover:bg-surface-2 hover:text-fg"
//                       >
//                         {openIds.has(f.id) ? (
//                           <FolderOpen size={13} />
//                         ) : (
//                           <Folder size={13} />
//                         )}
//                         <span className="truncate">{f.name}</span>
//                       </button>

//                       {openIds.has(f.id) &&
//                         f.requests.map((r) => {
//                           const active = r.id === activeRequest;
//                           return (
//                             <button
//                               key={r.id}
//                               // onClick={() => setActiveRequest(r.id)}
//                               onClick={() => openSaved(r)}
//                               className={`ml-3 flex h-7 w-[calc(100%-12px)] items-center gap-2 rounded-md px-2 text-left ${
//                                 active
//                                   ? "bg-surface-2 text-fg ring-1 ring-brand/60"
//                                   : "text-muted hover:bg-surface-2 hover:text-fg"
//                               }`}
//                             >
//                               <MethodBadge method={r.method} />
//                               <span className="truncate">{r.name}</span>
//                             </button>
//                           );
//                         })}
//                     </div>
//                   ))}
//               </div>
//             ))}
//           </div>
//         )}

//         {/* History */}
//         <NavItem
//           icon={Clock}
//           label="History"
//           active={nav === "history"}
//           onClick={() => setNav("history")}
//         />

//         {/* Environments */}
//         <NavItem
//           icon={Globe}
//           label="Environments"
//           active={nav === "environments"}
//           open={envsOpen}
//           onClick={() => {
//             setNav("environments");
//             toggle("environments");
//           }}
//         />
//         {envsOpen && (
//           <div className="ml-3 border-l border-line pl-1">
//             {environments.map((e) => (
//               <button
//                 key={e}
//                 onClick={() => setEnv(e)}
//                 className="flex h-7 w-full items-center gap-2 rounded-md px-2 text-left text-muted hover:bg-surface-2 hover:text-fg"
//               >
//                 <span
//                   className={`h-1.5 w-1.5 rounded-full ${
//                     activeEnv === e ? "bg-brand" : "border border-muted"
//                   }`}
//                 />
//                 <span className={activeEnv === e ? "text-fg" : ""}>{e}</span>
//               </button>
//             ))}
//           </div>
//         )}
//       </nav>

//       <div className="border-t border-line p-2">
//         <NavItem
//           icon={Settings}
//           label="Settings"
//           active={nav === "settings"}
//           onClick={() => setNav("settings")}
//         />
//       </div>
//     </aside>
//   );
// }

import { useEffect, useState } from "react";
import {
  ChevronRight,
  Clock,
  Folder,
  FolderOpen,
  Globe,
  Layers,
  Plus,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { environments } from "../../data/mock";
import { useStudio } from "../../store/useStudio";
import MethodBadge from "../Ui/MethodBadge";
import HistoryList from "./HistoryList";

type Nav = "collections" | "history" | "environments" | "settings";

function NavItem(props: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  open?: boolean; // undefined = not expandable
  onClick: () => void;
}) {
  const { icon: Icon, label, active, open, onClick } = props;
  return (
    <button
      onClick={onClick}
      className={`relative flex h-8 w-full items-center gap-2 rounded-md px-2 text-left transition-colors ${
        active
          ? "bg-surface-2 text-fg"
          : "text-muted hover:bg-surface-2 hover:text-fg"
      }`}
    >
      {active && (
        <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand" />
      )}
      <Icon size={15} className={active ? "text-brand" : ""} />
      <span className="flex-1 truncate">{label}</span>
      {open !== undefined && (
        <ChevronRight
          size={14}
          className={`transition-transform ${open ? "rotate-90" : ""}`}
        />
      )}
    </button>
  );
}

export default function Sidebar() {
  const [nav, setNav] = useState<Nav>("collections");
  const [openIds, setOpenIds] = useState<Set<string>>(new Set(["c1", "f1"]));

  const collections = useStudio((s) => s.collections);
  const activeRequest = useStudio((s) => s.activeId);
  const openSaved = useStudio((s) => s.openSaved);
  const activeEnv = useStudio((s) => s.activeEnv);
  const setEnv = useStudio((s) => s.setEnv);
  const addTab = useStudio((s) => s.addTab);

  const toggle = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  // (c) Auto-open the folder of the active request (e.g. right after saving it)
  const locKey =
    collections.flatMap((c) =>
      c.folders
        .filter((f) => f.requests.some((r) => r.id === activeRequest))
        .map((f) => `${c.id}|${f.id}`),
    )[0] ?? "";

  useEffect(() => {
    if (!locKey) return;
    const [cId, fId] = locKey.split("|");
    setOpenIds((prev) => new Set(prev).add("collections").add(cId).add(fId));
  }, [locKey]);

  const collectionsOpen = openIds.has("collections");
  const envsOpen = openIds.has("environments");

  return (
    <aside className="flex w-62.5 shrink-0 flex-col border-r border-line bg-surface">
      <div className="p-3">
        <button
          onClick={addTab}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand font-medium text-white hover:brightness-110"
        >
          <Plus size={16} />
          New Request
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-2">
        {/* Collections */}
        <NavItem
          icon={Layers}
          label="Collections"
          active={nav === "collections"}
          open={collectionsOpen}
          onClick={() => {
            setNav("collections");
            toggle("collections");
          }}
        />

        {collectionsOpen && (
          <div className="ml-3 border-l border-line pl-1">
            {collections.map((c) => (
              <div key={c.id}>
                <button
                  onClick={() => toggle(c.id)}
                  className="flex h-7 w-full items-center gap-1.5 rounded-md px-2 text-left text-fg hover:bg-surface-2"
                >
                  <ChevronRight
                    size={12}
                    className={`text-muted transition-transform ${
                      openIds.has(c.id) ? "rotate-90" : ""
                    }`}
                  />
                  <span className="truncate font-medium">{c.name}</span>
                </button>

                {openIds.has(c.id) &&
                  c.folders.map((f) => (
                    <div key={f.id} className="ml-3">
                      <button
                        onClick={() => toggle(f.id)}
                        className="flex h-7 w-full items-center gap-1.5 rounded-md px-2 text-left text-muted hover:bg-surface-2 hover:text-fg"
                      >
                        {openIds.has(f.id) ? (
                          <FolderOpen size={13} />
                        ) : (
                          <Folder size={13} />
                        )}
                        <span className="truncate">{f.name}</span>
                      </button>

                      {openIds.has(f.id) &&
                        f.requests.map((r) => {
                          const active = r.id === activeRequest;
                          return (
                            <button
                              key={r.id}
                              onClick={() => openSaved(r)}
                              className={`ml-3 flex h-7 w-[calc(100%-12px)] items-center gap-2 rounded-md px-2 text-left ${
                                active
                                  ? "bg-surface-2 text-fg ring-1 ring-brand/60"
                                  : "text-muted hover:bg-surface-2 hover:text-fg"
                              }`}
                            >
                              <MethodBadge method={r.method} />
                              <span className="truncate">{r.name}</span>
                            </button>
                          );
                        })}
                    </div>
                  ))}
              </div>
            ))}
          </div>
        )}

        {/* (d) History: now expandable, shows HistoryList below */}
        <NavItem
          icon={Clock}
          label="History"
          active={nav === "history"}
          open={openIds.has("history")}
          onClick={() => {
            setNav("history");
            toggle("history");
          }}
        />
        {openIds.has("history") && <HistoryList />}

        {/* Environments */}
        <NavItem
          icon={Globe}
          label="Environments"
          active={nav === "environments"}
          open={envsOpen}
          onClick={() => {
            setNav("environments");
            toggle("environments");
          }}
        />
        {envsOpen && (
          <div className="ml-3 border-l border-line pl-1">
            {environments.map((e) => (
              <button
                key={e}
                onClick={() => setEnv(e)}
                className="flex h-7 w-full items-center gap-2 rounded-md px-2 text-left text-muted hover:bg-surface-2 hover:text-fg"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    activeEnv === e ? "bg-brand" : "border border-muted"
                  }`}
                />
                <span className={activeEnv === e ? "text-fg" : ""}>{e}</span>
              </button>
            ))}
          </div>
        )}
      </nav>

      <div className="border-t border-line p-2">
        <NavItem
          icon={Settings}
          label="Settings"
          active={nav === "settings"}
          onClick={() => setNav("settings")}
        />
      </div>
    </aside>
  );
}
