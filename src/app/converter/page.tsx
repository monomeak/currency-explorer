import { PageIntro } from "@/components/page-intro";
import { Converter } from "@/features/converter";
import { Suspense } from "react";
export default function ConverterPage() {
  return (
    <div className="space-y-8">
      <PageIntro
        title="Currency converter"
        description="Convert using the latest available reference rate."
      />
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 p-8">
            Loading converter…
          </div>
        }
      >
        <Converter />
      </Suspense>
    </div>
  );
}
