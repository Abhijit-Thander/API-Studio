import TopBar from "./TopBar";
import Sidebar from "./Sidebar";

export default function AppShell() {
  return (
    <div className="flex h-full flex-col">
      <TopBar />

      <div className="flex min-h-0 flex-1">
        <Sidebar />

        <main className="flex min-w-0 flex-1 flex-col">
          {/* Request builder (Step 4-5) */}
          <section className="min-h-0 flex-1 overflow-auto border-b border-line p-4">
            <p className="text-muted">Request builder</p>
          </section>

          {/* Response viewer (Step 6) */}
          <section className="h-[42%] min-h-50 overflow-auto bg-surface p-4">
            <p className="text-muted">Response viewer</p>
          </section>
        </main>
      </div>
    </div>
  );
}
