import { PageIntro } from "@/components/page-intro";
import { RateExplorer } from "@/features/rate-explorer";
export default function RatesPage() {
  return (
    <div className="space-y-8">
      <PageIntro
        title="Exchange rates"
        description="Browse the latest available rates against your chosen base currency."
      />
      <RateExplorer />
    </div>
  );
}
