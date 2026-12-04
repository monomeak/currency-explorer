import { PageIntro } from "@/components/page-intro";
export default function AboutPage() {
  return (
    <div className="space-y-6">
      <PageIntro
        title="About Currency Explorer"
        description="A learning project for exploring reference exchange rates."
      />
      <p className="max-w-2xl text-slate-600 dark:text-slate-400">
        Latest rates will come from ExchangeRate-API, and historical
        observations from Frankfurter. Reference rates can differ from bank,
        payment provider, or money exchange quotes.
      </p>
    </div>
  );
}
