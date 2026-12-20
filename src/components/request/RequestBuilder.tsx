import { useState } from "react";
import { envVars } from "../../data/mock";
import { buildUrl } from "../../lib/request";
import { useStudio } from "../../store/useStudio";
import Tabs from "../Ui/Tabs";
import AuthPanel from "./AuthPanel";
import BodyEditor from "./BodyEditor";
import KeyValueTable, { activeCount } from "./KeyValueTable";
import RequestTabs from "./RequestTabs";
import UrlBar from "./UrlBar";
import ProxyToggle from "./ProxyToggle";

export default function RequestBuilder() {
  const tabs = useStudio((s) => s.tabs);
  const activeId = useStudio((s) => s.activeId);
  const activeEnv = useStudio((s) => s.activeEnv);
  const loading = useStudio(
    (s) => s.responses[s.activeId]?.phase === "loading",
  );
  const selectTab = useStudio((s) => s.selectTab);
  const addTab = useStudio((s) => s.addTab);
  const closeTab = useStudio((s) => s.closeTab);
  const update = useStudio((s) => s.updateActive);
  const send = useStudio((s) => s.send);
  const cancel = useStudio((s) => s.cancel);

  const [config, setConfig] = useState("params");

  const active = tabs.find((t) => t.id === activeId)!;
  const resolvedUrl = buildUrl(
    active.url,
    active.params,
    envVars[activeEnv] ?? {},
  );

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
        onSelect={selectTab}
        onClose={closeTab}
        onAdd={addTab}
      />

      <UrlBar
        method={active.method}
        url={active.url}
        loading={loading}
        onMethod={(method) => update({ method })}
        onUrl={(url) => update({ url })}
        onSend={send}
        onCancel={cancel}
      />

      {/* Resolved URL preview: variables + enabled params */}
      {resolvedUrl && resolvedUrl !== active.url && (
        <p className="-mt-1 truncate px-3 pb-2 font-mono text-[11px] text-muted">
          → {resolvedUrl}
        </p>
      )}

      <div className="relative px-3">
        <Tabs items={configTabs} active={config} onChange={setConfig} />
        <div className="absolute right-3 top-0 flex h-9 items-center">
          <ProxyToggle />
        </div>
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
