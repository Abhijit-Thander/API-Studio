// import { create } from "zustand";
// import { envVars, savedUrls, type SavedRequest } from "../data/mock";
// import { sendRequest, type ApiResponse } from "../lib/http";
// import { emptyRow, rowsFrom } from "../components/request/KeyValueTable";
// import type { RequestTab } from "../components/request/RequestTabs";
// import { persist } from "zustand/middleware";

// const controllers = new Map<string, AbortController>();

// // No entry in `responses` = idle (nothing sent yet)
// export type ResponseState =
//   | { phase: "loading" }
//   | { phase: "done"; data: ApiResponse }
//   | { phase: "error"; message: string };

// interface Studio {
//   tabs: RequestTab[];
//   activeId: string;
//   responses: Record<string, ResponseState>;
//   activeEnv: string;

//   selectTab: (id: string) => void;
//   addTab: () => void;
//   closeTab: (id: string) => void;
//   updateActive: (patch: Partial<RequestTab>) => void;
//   openSaved: (req: SavedRequest) => void;
//   setEnv: (name: string) => void;
//   send: () => Promise<void>;
//   cancel: () => void;
// }

// const blankTab = (id: string = crypto.randomUUID()): RequestTab => ({
//   id,
//   name: "Untitled Request",
//   method: "GET",
//   url: "",
//   params: [emptyRow()],
//   headers: [emptyRow()],
//   body: "",
//   authType: "none",
//   token: "",
// });

// // Tab ids match saved request ids (r1, r2), so the sidebar can highlight the active one
// const initialTabs = (): RequestTab[] => [
//   {
//     ...blankTab("r1"),
//     name: "List customers",
//     url: savedUrls.r1,
//     params: rowsFrom([
//       ["limit", "10"],
//       ["page", "1"],
//     ]),
//     headers: rowsFrom([["Accept", "application/json"]]),
//     authType: "bearer",
//     token: "{{access_token}}",
//   },
//   {
//     ...blankTab("r2"),
//     name: "Create customer",
//     method: "POST",
//     url: savedUrls.r2,
//     headers: rowsFrom([["Content-Type", "application/json"]]),
//     body: '{\n  "name": "Abhi",\n  "email": "abhi@example.com"\n}',
//     authType: "bearer",
//     token: "{{access_token}}",
//   },
// ];

// export const useStudio = create<Studio>()(
//   persist(
//     (set, get) => ({
//       tabs: initialTabs(),
//       activeId: "r1",
//       responses: {},
//       activeEnv: "Production",

//       selectTab: (id) => set({ activeId: id }),

//       addTab: () => {
//         const t = blankTab();
//         set((s) => ({ tabs: [...s.tabs, t], activeId: t.id }));
//       },

//       closeTab: (id) =>
//         set((s) => {
//           if (s.tabs.length === 1) return s;
//           const idx = s.tabs.findIndex((t) => t.id === id);
//           const tabs = s.tabs.filter((t) => t.id !== id);
//           const responses = { ...s.responses };
//           delete responses[id];
//           const activeId =
//             id === s.activeId ? tabs[Math.max(0, idx - 1)].id : s.activeId;
//           return { tabs, responses, activeId };
//         }),

//       updateActive: (patch) =>
//         set((s) => ({
//           tabs: s.tabs.map((t) =>
//             t.id === s.activeId ? { ...t, ...patch } : t,
//           ),
//         })),

//       openSaved: (req) => {
//         if (get().tabs.some((t) => t.id === req.id)) {
//           set({ activeId: req.id });
//           return;
//         }
//         const hasBody = req.method !== "GET" && req.method !== "DELETE";
//         const tab: RequestTab = {
//           ...blankTab(req.id),
//           name: req.name,
//           method: req.method,
//           url: savedUrls[req.id] ?? "{{baseUrl}}/",
//           headers: hasBody
//             ? rowsFrom([["Content-Type", "application/json"]])
//             : [emptyRow()],
//           authType: "bearer",
//           token: "{{access_token}}",
//         };
//         set((s) => ({ tabs: [...s.tabs, tab], activeId: req.id }));
//       },

//       setEnv: (name) => set({ activeEnv: name }),

//       send: async () => {
//         const { tabs, activeId, activeEnv, responses } = get();
//         const tab = tabs.find((t) => t.id === activeId);
//         if (!tab || responses[tab.id]?.phase === "loading") return;

//         set((s) => ({
//           responses: { ...s.responses, [tab.id]: { phase: "loading" } },
//         }));

//         const controller = new AbortController();
//         controllers.set(tab.id, controller);
//         let timedOut = false;
//         const timer = setTimeout(() => {
//           timedOut = true;
//           controller.abort();
//         }, 30_000);

//         let next: ResponseState;
//         try {
//           const data = await sendRequest({
//             method: tab.method,
//             url: tab.url,
//             params: tab.params,
//             headers: tab.headers,
//             body: tab.body,
//             authType: tab.authType,
//             token: tab.token,
//             vars: envVars[activeEnv] ?? {},
//             signal: controller.signal,
//           });
//           next = { phase: "done", data };
//         } catch (e) {
//           const err = e as Error;
//           next = {
//             phase: "error",
//             message:
//               err.name === "AbortError"
//                 ? timedOut
//                   ? "Request timed out after 30 seconds."
//                   : "Request cancelled."
//                 : err.message || "Something went wrong.",
//           };
//         } finally {
//           clearTimeout(timer);
//           controllers.delete(tab.id);
//         }

//         // Tab may have been closed while the request was in flight
//         if (!get().tabs.some((t) => t.id === tab.id)) return;

//         set((s) => ({ responses: { ...s.responses, [tab.id]: next } }));
//       },

//       cancel: () => controllers.get(get().activeId)?.abort(),
//     }),
//     { name: "api-studio-v1", version: 1 },
//   ),
// );

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  collections as seedCollections,
  envVars,
  savedUrls,
  type Collection,
  type Method,
  type SavedData,
  type SavedRequest,
} from "../data/mock";
import { sendRequest, type ApiResponse } from "../lib/http";
import { buildUrl } from "../lib/request";
import { emptyRow, rowsFrom } from "../components/request/KeyValueTable";
import type { RequestTab } from "../components/request/RequestTabs";

// No entry in `responses` = idle (nothing sent yet)
export type ResponseState =
  | { phase: "loading" }
  | { phase: "done"; data: ApiResponse }
  | { phase: "error"; message: string };

export interface HistoryEntry {
  id: string;
  at: number;
  method: Method;
  url: string; // resolved URL that was actually sent
  status?: number; // undefined = failed before getting a response
  statusText: string;
  timeMs?: number;
  error?: string;
  request: Omit<RequestTab, "id">; // snapshot, so it can be re-opened
}

interface Studio {
  tabs: RequestTab[];
  activeId: string;
  responses: Record<string, ResponseState>;
  activeEnv: string;
  collections: Collection[];
  history: HistoryEntry[];

  useProxy: boolean;
  setProxy: (v: boolean) => void;

  selectTab: (id: string) => void;
  addTab: () => void;
  closeTab: (id: string) => void;
  updateActive: (patch: Partial<RequestTab>) => void;
  openSaved: (req: SavedRequest) => void;
  setEnv: (name: string) => void;
  send: () => Promise<void>;
  cancel: () => void;
  saveActive: (name: string, folderId?: string) => void;
  openFromHistory: (entry: HistoryEntry) => void;
  clearHistory: () => void;
}

const controllers = new Map<string, AbortController>();

export const isSaved = (cols: Collection[], id: string) =>
  cols.some((c) => c.folders.some((f) => f.requests.some((r) => r.id === id)));

const toData = (t: RequestTab): SavedData => ({
  url: t.url,
  params: t.params,
  headers: t.headers,
  body: t.body,
  authType: t.authType,
  token: t.token,
});

const blankTab = (id: string = crypto.randomUUID()): RequestTab => ({
  id,
  name: "Untitled Request",
  method: "GET",
  url: "",
  params: [emptyRow()],
  headers: [emptyRow()],
  body: "",
  authType: "none",
  token: "",
});

// Tab ids match saved request ids (r1, r2), so the sidebar can highlight the active one
const initialTabs = (): RequestTab[] => [
  {
    ...blankTab("r1"),
    name: "List customers",
    url: savedUrls.r1,
    params: rowsFrom([
      ["limit", "10"],
      ["page", "1"],
    ]),
    headers: rowsFrom([["Accept", "application/json"]]),
    authType: "bearer",
    token: "{{access_token}}",
  },
  {
    ...blankTab("r2"),
    name: "Create customer",
    method: "POST",
    url: savedUrls.r2,
    headers: rowsFrom([["Content-Type", "application/json"]]),
    body: '{\n  "name": "Abhi",\n  "email": "abhi@example.com"\n}',
    authType: "bearer",
    token: "{{access_token}}",
  },
];

export const useStudio = create<Studio>()(
  persist(
    (set, get) => ({
      tabs: initialTabs(),
      activeId: "r1",
      responses: {},
      activeEnv: "Production",
      collections: seedCollections,
      history: [],
      useProxy: import.meta.env.DEV, // ON while developing, OFF in a deployed build

      selectTab: (id) => set({ activeId: id }),

      addTab: () => {
        const t = blankTab();
        set((s) => ({ tabs: [...s.tabs, t], activeId: t.id }));
      },

      closeTab: (id) =>
        set((s) => {
          if (s.tabs.length === 1) return s;
          const idx = s.tabs.findIndex((t) => t.id === id);
          const tabs = s.tabs.filter((t) => t.id !== id);
          const responses = { ...s.responses };
          delete responses[id];
          const activeId =
            id === s.activeId ? tabs[Math.max(0, idx - 1)].id : s.activeId;
          return { tabs, responses, activeId };
        }),

      updateActive: (patch) =>
        set((s) => ({
          tabs: s.tabs.map((t) =>
            t.id === s.activeId ? { ...t, ...patch } : t,
          ),
        })),

      openSaved: (req) => {
        if (get().tabs.some((t) => t.id === req.id)) {
          set({ activeId: req.id });
          return;
        }
        const base: RequestTab = {
          ...blankTab(req.id),
          name: req.name,
          method: req.method,
        };
        const hasBody = req.method !== "GET" && req.method !== "DELETE";
        const tab: RequestTab = req.data
          ? { ...base, ...req.data }
          : {
              ...base,
              url: savedUrls[req.id] ?? "{{baseUrl}}/",
              headers: hasBody
                ? rowsFrom([["Content-Type", "application/json"]])
                : [emptyRow()],
              authType: "bearer",
              token: "{{access_token}}",
            };
        set((s) => ({ tabs: [...s.tabs, tab], activeId: req.id }));
      },

      setEnv: (name) => set({ activeEnv: name }),
      setProxy: (v) => set({ useProxy: v }),

      send: async () => {
        const { tabs, activeId, activeEnv, responses, useProxy } = get();
        const tab = tabs.find((t) => t.id === activeId);
        if (!tab || responses[tab.id]?.phase === "loading") return;

        set((s) => ({
          responses: { ...s.responses, [tab.id]: { phase: "loading" } },
        }));

        const vars = envVars[activeEnv] ?? {};
        const controller = new AbortController();
        controllers.set(tab.id, controller);
        let timedOut = false;
        const timer = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, 30_000);

        let next: ResponseState;
        let cancelled = false;
        try {
          const data = await sendRequest({
            method: tab.method,
            url: tab.url,
            params: tab.params,
            headers: tab.headers,
            body: tab.body,
            authType: tab.authType,
            token: tab.token,
            vars,
            viaProxy: useProxy,
            signal: controller.signal,
          });
          next = { phase: "done", data };
        } catch (e) {
          const err = e as Error;
          const aborted = err.name === "AbortError";
          cancelled = aborted && !timedOut;
          next = {
            phase: "error",
            message: aborted
              ? timedOut
                ? "Request timed out after 30 seconds."
                : "Request cancelled."
              : err.message || "Something went wrong.",
          };
        } finally {
          clearTimeout(timer);
          controllers.delete(tab.id);
        }

        // History: every finished request, except ones the user cancelled
        if (!cancelled) {
          const request: Omit<RequestTab, "id"> = {
            name: tab.name,
            method: tab.method,
            url: tab.url,
            params: tab.params,
            headers: tab.headers,
            body: tab.body,
            authType: tab.authType,
            token: tab.token,
          };
          const entry: HistoryEntry = {
            id: crypto.randomUUID(),
            at: Date.now(),
            method: tab.method,
            url: buildUrl(tab.url, tab.params, vars) || tab.url,
            status: next.phase === "done" ? next.data.status : undefined,
            statusText: next.phase === "done" ? next.data.statusText : "",
            timeMs: next.phase === "done" ? next.data.timeMs : undefined,
            error: next.phase === "error" ? next.message : undefined,
            request,
          };
          set((s) => ({ history: [entry, ...s.history].slice(0, 50) }));
        }

        // Tab may have been closed while the request was in flight
        if (!get().tabs.some((t) => t.id === tab.id)) return;

        set((s) => ({ responses: { ...s.responses, [tab.id]: next } }));
      },

      cancel: () => controllers.get(get().activeId)?.abort(),

      saveActive: (name, folderId) =>
        set((s) => {
          const tab = s.tabs.find((t) => t.id === s.activeId);
          if (!tab) return s;

          const finalName = name.trim() || tab.name;
          const entry: SavedRequest = {
            id: tab.id,
            name: finalName,
            method: tab.method,
            data: toData(tab),
          };

          let collections: Collection[];
          if (isSaved(s.collections, tab.id)) {
            // Already saved: overwrite in place
            collections = s.collections.map((c) => ({
              ...c,
              folders: c.folders.map((f) => ({
                ...f,
                requests: f.requests.map((r) => (r.id === tab.id ? entry : r)),
              })),
            }));
          } else {
            if (!folderId) return s;
            collections = s.collections.map((c) => ({
              ...c,
              folders: c.folders.map((f) =>
                f.id === folderId
                  ? { ...f, requests: [...f.requests, entry] }
                  : f,
              ),
            }));
          }

          return {
            collections,
            tabs: s.tabs.map((t) =>
              t.id === tab.id ? { ...t, name: finalName } : t,
            ),
          };
        }),

      openFromHistory: (entry) => {
        const tab: RequestTab = { ...entry.request, id: crypto.randomUUID() };
        set((s) => ({ tabs: [...s.tabs, tab], activeId: tab.id }));
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "api-studio-v1",
      version: 2,

      // v1 data (tabs/env only) is still valid, just keep it
      migrate: (persisted) => persisted as Studio,

      // Never save `responses`, otherwise a "loading" state could get stuck forever
      partialize: (s) => ({
        tabs: s.tabs,
        activeId: s.activeId,
        activeEnv: s.activeEnv,
        collections: s.collections,
        history: s.history,
      }),

      merge: (persisted, current) => {
        const p = persisted as Partial<Studio> | undefined;
        if (!p?.tabs?.length) return current;
        const activeId = p.tabs.some((t) => t.id === p.activeId)
          ? (p.activeId as string)
          : p.tabs[0].id;
        return { ...current, ...p, activeId };
      },
    },
  ),
);
