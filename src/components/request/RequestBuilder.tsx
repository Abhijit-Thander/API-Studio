import { useState } from "react";
import type { Method } from "../../data/mock";
import Tabs from "../Ui/Tabs";
import AuthPanel from "./AuthPanel";
import BodyEditor from "./BodyEditor";
import KeyValueTable, {
  activeCount,
  emptyRow,
  rowsFrom,
} from "./KeyValueTable";
import RequestTabs, { type RequestTab } from "./RequestTabs";
import UrlBar from "./UrlBar";

const newTab = (): RequestTab => ({
  id: crypto.randomUUID(),
  name: "Untitled Request",
  method: "GET",
  url: "",
  params: [emptyRow()],
  headers: [emptyRow()],
  body: "",
  authType: "none",
  token: "",
});

const initialTabs = (): RequestTab[] => [
  {
    id: "t1",
    name: "List customers",
    method: "GET",
    url: "https://api.example.com/v1/customers",
    params: [emptyRow()],

    headers: rowsFrom([["Accept", "application/json"]]),
    body: "",
    authType: "bearer",
    token: "{{access_token}}",
  },
  {
    id: "t2",
    name: "Create customer",
    method: "POST",
    url: "https://api.example.com/v1/customers",
    params: [emptyRow()],
    headers: rowsFrom([["Content-Type", "application/json"]]),
    body: '{\n  "name": "Abhi",\n  "email": "abhi@example.com"\n}',
    authType: "bearer",
    token: "{{access_token}}",
  },
];

export default function RequestBuilder() {
  const [tabs, setTabs] = useState<RequestTab[]>(initialTabs);
  const [activeId, setActiveId] = useState("t1");
  const [config, setConfig] = useState("params");

  const active = tabs.find((t) => t.id === activeId)!;

  const update = (patch: Partial<RequestTab>) =>
    setTabs((ts) =>
      ts.map((t) => (t.id === activeId ? { ...t, ...patch } : t)),
    );

  const add = () => {
    const t = newTab();
    setTabs((ts) => [...ts, t]);
    setActiveId(t.id);
  };

  const close = (id: string) => {
    const idx = tabs.findIndex((t) => t.id === id);
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (id === activeId) setActiveId(next[Math.max(0, idx - 1)].id);
  };

  const configTabs = [
    { id: "params", label: "Params", count: activeCount(active.params) },
    { id: "headers", label: "Headers", count: activeCount(active.headers) },
    { id: "auth", label: "Authorization" },
    { id: "body", label: "Body" },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <RequestTabs
        tabs={tabs}
        activeId={activeId}
        onSelect={setActiveId}
        onClose={close}
        onAdd={add}
      />

      <UrlBar
        method={active.method}
        url={active.url}
        onMethod={(method: Method) => update({ method })}
        onUrl={(url) => update({ url })}
        onSend={() => console.log("send", active)}
      />

      <div className="px-3">
        <Tabs items={configTabs} active={config} onChange={setConfig} />
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-3">
        {config === "params" && (
          <KeyValueTable
            rows={active.params}
            onChange={(params) => update({ params })}
          />
        )}
        {config === "headers" && (
          <KeyValueTable
            rows={active.headers}
            onChange={(headers) => update({ headers })}
          />
        )}
        {config === "auth" && (
          <AuthPanel
            type={active.authType}
            token={active.token}
            onType={(authType) => update({ authType })}
            onToken={(token) => update({ token })}
          />
        )}
        {config === "body" && (
          <BodyEditor
            value={active.body}
            onChange={(body) => update({ body })}
          />
        )}
      </div>
    </div>
  );
}
