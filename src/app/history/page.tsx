import { PageIntro } from "@/components/page-intro";
import { HistoryExplorer } from "@/features/history-explorer";
import { Suspense } from "react";
export default function HistoryPage() {
  return (
    <div className="space-y-8">
      <PageIntro
        title="Historical trends"
        description="Explore actual daily observations from Frankfurter."
      />
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 p-8">
            Loading history…
          </div>
        }
      >
        <HistoryExplorer />
      </Suspense>
    </div>
  );
}
