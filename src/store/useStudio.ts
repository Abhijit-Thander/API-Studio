import { create } from "zustand";
import { envVars, savedUrls, type SavedRequest } from "../data/mock";
import { sendRequest, type ApiResponse } from "../lib/http";
import { emptyRow, rowsFrom } from "../components/request/KeyValueTable";
import type { RequestTab } from "../components/request/RequestTabs";

const controllers = new Map<string, AbortController>();

// No entry in `responses` = idle (nothing sent yet)
export type ResponseState =
  | { phase: "loading" }
  | { phase: "done"; data: ApiResponse }
  | { phase: "error"; message: string };

interface Studio {
  tabs: RequestTab[];
  activeId: string;
  responses: Record<string, ResponseState>;
  activeEnv: string;

  selectTab: (id: string) => void;
  addTab: () => void;
  closeTab: (id: string) => void;
  updateActive: (patch: Partial<RequestTab>) => void;
  openSaved: (req: SavedRequest) => void;
  setEnv: (name: string) => void;
  send: () => Promise<void>;
  cancel: () => void;
}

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

export const useStudio = create<Studio>()((set, get) => ({
  tabs: initialTabs(),
  activeId: "r1",
  responses: {},
  activeEnv: "Production",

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
      tabs: s.tabs.map((t) => (t.id === s.activeId ? { ...t, ...patch } : t)),
    })),

  openSaved: (req) => {
    if (get().tabs.some((t) => t.id === req.id)) {
      set({ activeId: req.id });
      return;
    }
    const hasBody = req.method !== "GET" && req.method !== "DELETE";
    const tab: RequestTab = {
      ...blankTab(req.id),
      name: req.name,
      method: req.method,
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

  // send: async () => {
  //   const { tabs, activeId, activeEnv, responses } = get();
  //   const tab = tabs.find((t) => t.id === activeId);
  //   if (!tab || responses[tab.id]?.phase === "loading") return;

  //   set((s) => ({
  //     responses: { ...s.responses, [tab.id]: { phase: "loading" } },
  //   }));

  //   const vars = envVars[activeEnv] ?? {};
  //   const data = await mockSend({
  //     method: tab.method,
  //     url: buildUrl(tab.url, tab.params, vars),
  //     rawBody: tab.body,
  //     unauthorized:
  //       tab.authType === "bearer" && !interpolate(tab.token, vars).trim(),
  //   });

  //   // Tab may have been closed while the request was in flight
  //   if (!get().tabs.some((t) => t.id === tab.id)) return;

  //   set((s) => ({
  //     responses: { ...s.responses, [tab.id]: { phase: "done", data } },
  //   }));
  // },
  send: async () => {
    const { tabs, activeId, activeEnv, responses } = get();
    const tab = tabs.find((t) => t.id === activeId);
    if (!tab || responses[tab.id]?.phase === "loading") return;

    set((s) => ({
      responses: { ...s.responses, [tab.id]: { phase: "loading" } },
    }));

    const controller = new AbortController();
    controllers.set(tab.id, controller);
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 30_000);

    let next: ResponseState;
    try {
      const data = await sendRequest({
        method: tab.method,
        url: tab.url,
        params: tab.params,
        headers: tab.headers,
        body: tab.body,
        authType: tab.authType,
        token: tab.token,
        vars: envVars[activeEnv] ?? {},
        signal: controller.signal,
      });
      next = { phase: "done", data };
    } catch (e) {
      const err = e as Error;
      next = {
        phase: "error",
        message:
          err.name === "AbortError"
            ? timedOut
              ? "Request timed out after 30 seconds."
              : "Request cancelled."
            : err.message || "Something went wrong.",
      };
    } finally {
      clearTimeout(timer);
      controllers.delete(tab.id);
    }

    // Tab may have been closed while the request was in flight
    if (!get().tabs.some((t) => t.id === tab.id)) return;

    set((s) => ({ responses: { ...s.responses, [tab.id]: next } }));
  },

  cancel: () => controllers.get(get().activeId)?.abort(),
}));
