import { PageIntro } from "@/components/page-intro";
import { RateExplorer } from "@/features/rate-explorer";
import { Suspense } from "react";
export default function RatesPage() {
  return (
    <div className="space-y-8">
      <PageIntro
        title="Exchange rates"
        description="Browse the latest available rates against your chosen base currency."
      />
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 p-8">
            Loading rates�
          </div>
        }
      >
        <RateExplorer />
      </Suspense>
    </div>
  );
}
