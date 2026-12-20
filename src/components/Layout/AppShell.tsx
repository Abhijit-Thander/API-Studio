import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import RequestBuilder from "../request/RequestBuilder";

export default function AppShell() {
  return (
    <div className="flex h-full flex-col">
      <TopBar />

      <div className="flex min-h-0 flex-1">
        <Sidebar />

        <main className="flex min-w-0 flex-1 flex-col">
          {/* Request builder (Step 4-5) */}
          {/* Request builder */}
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden border-b border-line">
            <RequestBuilder />
          </section>

          {/* Response viewer (Step 6) */}
          <section className="h-[42%] min-h-50  overflow-auto bg-surface p-2">
            <p className="text-muted">Response </p>
          </section>
        </main>
      </div>
    </div>
  );
}
