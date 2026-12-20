import { useRef } from "react";
import { useSplit } from "../../hooks/useSplit";
import RequestBuilder from "../request/RequestBuilder";
import ResponseViewer from "../response/ResponseViewer";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function AppShell() {
  const mainRef = useRef<HTMLElement>(null);
  const { ratio, dragging, handleProps } = useSplit(mainRef);

  return (
    <div className="flex h-full flex-col">
      <TopBar />

      <div className="flex min-h-0 flex-1">
        <Sidebar />

        <main
          ref={mainRef}
          className={`flex min-h-0 min-w-0 flex-1 flex-col ${
            dragging ? "select-none" : ""
          }`}
        >
          {/* Request builder */}
          <section className="flex min-h-60 flex-1 flex-col overflow-hidden">
            <RequestBuilder />
          </section>

          {/* Draggable divider: 1px line, bigger invisible hit area */}
          <div
            {...handleProps}
            className="group relative z-10 h-px shrink-0 cursor-row-resize touch-none bg-line outline-none"
          >
            <span className="absolute inset-x-0 -bottom-1 -top-1" />
            <span
              className={`absolute inset-x-0 -top-px h-0.75 transition-colors ${
                dragging
                  ? "bg-brand"
                  : "group-hover:bg-brand/60 group-focus-visible:bg-brand"
              }`}
            />
          </div>

          {/* Response viewer */}
          <section
            style={{ height: `${ratio * 100}%` }}
            className="flex min-h-35 shrink-0 flex-col overflow-hidden bg-surface"
          >
            <ResponseViewer />
          </section>
        </main>
      </div>
    </div>
  );
}
