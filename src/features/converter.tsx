"use client";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { CurrencySelect } from "@/components/currency-select";
import { DataState } from "@/components/data-state";
import { loadCurrencies, loadRates } from "@/lib/api-client";
import { convert, formatAmount, formatRate } from "@/lib/rates";
import { estimateBuySell } from "@/lib/buy-sell";
import { ArrowRightLeft } from "lucide-react";

export function Converter() {
  const params = useSearchParams();
  const router = useRouter();
  const [from, setFrom] = useState(params.get("from") ?? "USD");
  const [to, setTo] = useState(params.get("to") ?? "KHR");
  const [amount, setAmount] = useState(params.get("amount") ?? "100");
  const [spread, setSpread] = useState("");
  const currencies = useQuery({
    queryKey: ["currencies"],
    queryFn: ({ signal }) => loadCurrencies(signal),
  });
  const rates = useQuery({
    queryKey: ["rates", { base: from }],
    queryFn: ({ signal }) => loadRates(from, signal),
  });
  const numeric = Number(amount);
  const valid =
    amount.trim() !== "" && Number.isFinite(numeric) && numeric >= 0;
  const rate = rates.data?.rates[to];
  const result = valid && rate ? convert(numeric, 1, rate) : null;
  const spreadValue = spread.trim() === "" ? null : Number(spread);
  const estimate =
    from === "USD" && to === "KHR" && rate && spreadValue !== null
      ? estimateBuySell(rate, spreadValue)
      : null;
  function update(nextFrom: string, nextTo: string, nextAmount: string) {
    setFrom(nextFrom);
    setTo(nextTo);
    setAmount(nextAmount);
    router.replace(
      `/converter?${new URLSearchParams({ from: nextFrom, to: nextTo, amount: nextAmount })}`,
      { scroll: false },
    );
  }
  const options = currencies.data?.data ?? [
    {
      code: "USD",
      name: "US Dollar",
      latestSupported: true,
      historySupported: true,
    },
    {
      code: "KHR",
      name: "Cambodian Riel",
      latestSupported: true,
      historySupported: false,
    },
  ];
  return (
    <div className="max-w-3xl space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      {currencies.isError && (
        <DataState
          message={currencies.error.message}
          retry={() => currencies.refetch()}
        />
      )}
      <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <CurrencySelect
          id="from"
          label="From"
          value={from}
          onChange={(value) => update(value, to, amount)}
          currencies={options}
        />
        <button
          type="button"
          onClick={() => update(to, from, amount)}
          aria-label={`Reverse currencies: ${to} to ${from}`}
          title="Reverse currencies"
          className="group mx-auto flex size-12 items-center justify-center rounded-full border border-teal-200 bg-teal-50 text-teal-800 shadow-sm transition-all duration-300 hover:rotate-180 hover:border-teal-500 hover:bg-teal-100 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 active:scale-95 sm:mb-1 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-200"
        >
          <ArrowRightLeft
            size={21}
            className="rotate-90 sm:rotate-0"
            aria-hidden
          />
        </button>
        <CurrencySelect
          id="to"
          label="To"
          value={to}
          onChange={(value) => update(from, value, amount)}
          currencies={options}
        />
      </div>
      <p
        className="text-center text-xs font-medium text-slate-500 dark:text-slate-400"
        aria-live="polite"
      >
        {from} → {to} · Use the arrow to reverse
      </p>
      <div className="space-y-2">
        <label
          htmlFor="amount"
          className="text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          Amount
        </label>
        <input
          id="amount"
          type="number"
          min="0"
          step="any"
          value={amount}
          onChange={(event) => update(from, to, event.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-lg outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900"
        />
        {!valid && (
          <p role="alert" className="text-sm text-red-600">
            Enter a nonnegative amount.
          </p>
        )}
      </div>
      {rates.isPending ? (
        <DataState message="Loading latest rates…" />
      ) : rates.isError ? (
        <DataState
          message={rates.error.message}
          retry={() => rates.refetch()}
        />
      ) : rate === undefined ? (
        <DataState message="This rate is unavailable." />
      ) : (
        <div className="rounded-2xl bg-teal-50 p-6 dark:bg-teal-950/40">
          <p className="text-sm text-teal-800 dark:text-teal-300">
            Converted amount
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">
            {result === null ? "—" : formatAmount(result, to)}
          </p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            1 {from} = {formatRate(rate)} {to}
          </p>
          {from === "USD" && to === "KHR" && (
            <p className="mt-2 text-sm font-medium text-teal-900 dark:text-teal-200">
              To get 1 USD at this reference rate, pay {formatRate(rate)} KHR.
              An exchange counter may charge more.
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {rates.data.source} · Updated{" "}
            {new Date(rates.data.updatedAt).toLocaleString()}
          </p>
          <button
            type="button"
            disabled={result === null}
            onClick={() => navigator.clipboard.writeText(String(result))}
            className="mt-4 text-sm font-semibold text-teal-700 underline disabled:opacity-50 dark:text-teal-300"
          >
            Copy result
          </button>
        </div>
      )}
      {/* {from === "USD" &&
        to === "KHR" &&
        rate !== undefined &&
        !rates.isError && (
          <section
            aria-labelledby="buy-sell-title"
            className="space-y-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-700"
          >
            <div>
              <h2 id="buy-sell-title" className="text-lg font-semibold">
                USD buy and sell estimate
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Buy and sell are labeled from the exchange counter&apos;s
                perspective. Enter a spread to estimate its two different rates.
              </p>
            </div>
            <div className="max-w-xs space-y-2">
              <label htmlFor="spread" className="text-sm font-medium">
                Spread from reference rate (%)
              </label>
              <input
                id="spread"
                type="number"
                min="0"
                max="25"
                step="0.01"
                value={spread}
                onChange={(event) => setSpread(event.target.value)}
                placeholder="Enter a quoted spread"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            {spread !== "" && estimate === null && (
              <p role="alert" className="text-sm text-red-600">
                Enter a spread between 0% and 25%.
              </p>
            )}
            {estimate && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <p className="text-sm font-semibold">
                    Counter buys USD · ទិញ USD
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    You sell USD and receive KHR
                  </p>
                  <p className="mt-2 text-lg font-semibold tabular-nums">
                    1 USD → {formatRate(estimate.sellRate)} KHR
                  </p>
                  <p className="mt-1 text-sm">
                    {valid ? formatAmount(numeric, "USD") : "USD amount"} →{" "}
                    {valid
                      ? formatAmount(numeric * estimate.sellRate, "KHR")
                      : "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <p className="text-sm font-semibold">
                    Counter sells USD · លក់ USD
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    You pay KHR and receive USD
                  </p>
                  <p className="mt-2 text-lg font-semibold tabular-nums">
                    {formatRate(estimate.buyRate)} KHR → 1 USD
                  </p>
                  <p className="mt-1 text-sm">
                    {valid
                      ? formatAmount(numeric * estimate.buyRate, "KHR")
                      : "KHR amount"}{" "}
                    → {valid ? formatAmount(numeric, "USD") : "—"}
                  </p>
                </div>
              </div>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Illustrative calculation using your entered spread and the{" "}
              {rates.data?.source} reference rate. No provider buy/sell quote is
              available; actual counter rates and fees may differ.
            </p>
          </section>
        )} */}
      <a
        href="https://www.exchangerate-api.com"
        className="inline-block text-xs text-slate-500 underline dark:text-slate-400"
      >
        Rates By Exchange Rate API
      </a>
    </div>
  );
}
