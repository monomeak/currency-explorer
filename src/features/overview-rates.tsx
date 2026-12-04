"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { loadRates } from "@/lib/api-client";
import { formatRate } from "@/lib/rates";
import { DataState } from "@/components/data-state";
import { ArrowUpRight } from "lucide-react";

const popular = ["KHR", "THB", "VND", "CNY", "JPY", "EUR", "SGD", "KRW", "GBP"];
export function OverviewRates() {
  const rates = useQuery({
    queryKey: ["rates", { base: "USD" }],
    queryFn: ({ signal }) => loadRates("USD", signal),
  });
  return (
    <section aria-labelledby="popular-rates" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[.2em] text-teal-700 dark:text-teal-300">
            Market snapshot
          </p>
          <h2
            id="popular-rates"
            className="text-3xl font-semibold tracking-tight"
          >
            Popular rates
          </h2>
        </div>
        <Link
          href="/rates"
          className="text-sm font-semibold text-teal-700 underline dark:text-teal-300"
        >
          View all rates
        </Link>
      </div>
      {rates.isPending ? (
        <DataState message="Loading latest rates…" />
      ) : rates.isError ? (
        <DataState
          message={rates.error.message}
          retry={() => rates.refetch()}
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {popular
              .filter((code) => rates.data.rates[code])
              .map((code) => (
                <Link
                  key={code}
                  href={`/converter?from=USD&to=${code}&amount=1`}
                  className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg hover:shadow-teal-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700"
                >
                  <div>
                    <p className="text-xs text-slate-500">1 USD to</p>
                    <p className="mt-1 font-semibold">{code}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-xl font-semibold tabular-nums">
                      {formatRate(rates.data.rates[code])}
                    </p>
                    <ArrowUpRight
                      size={17}
                      className="text-slate-400 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-teal-700"
                      aria-hidden
                    />
                  </div>
                </Link>
              ))}
          </div>
          <p className="text-xs text-slate-500">
            {rates.data.source} · Updated{" "}
            {new Date(rates.data.updatedAt).toLocaleString()} ·{" "}
            <a href="https://www.exchangerate-api.com" className="underline">
              Rates By Exchange Rate API
            </a>
          </p>
        </>
      )}
    </section>
  );
}
