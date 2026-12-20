import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import RequestBuilder from "../request/RequestBuilder";
import ResponseViewer from "../response/ResponseViewer";

export default function AppShell() {
  return (
    <div className="flex h-full flex-col">
      <TopBar />

      <div className="flex min-h-0 flex-1">
        <Sidebar />

        <main className="flex min-w-0 flex-1 flex-col">
          {/* Request builder */}
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden border-b border-line">
            <RequestBuilder />
          </section>

          {/* Response viewer  */}
          <section className="flex h-[42%] min-h-55 flex-col overflow-hidden bg-surface">
            <ResponseViewer />
          </section>
        </main>
      </div>
    </div>
  );
}
