"use client";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { CurrencySelect } from "@/components/currency-select";
import { DataState } from "@/components/data-state";
import { loadCurrencies, loadRates } from "@/lib/api-client";
import { convert, formatAmount, formatRate } from "@/lib/rates";

export function Converter() {
  const params = useSearchParams();
  const router = useRouter();
  const [from, setFrom] = useState(params.get("from") ?? "USD");
  const [to, setTo] = useState(params.get("to") ?? "KHR");
  const [amount, setAmount] = useState(params.get("amount") ?? "100");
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
      <div className="grid gap-5 sm:grid-cols-2">
        <CurrencySelect
          id="from"
          label="From"
          value={from}
          onChange={(value) => update(value, to, amount)}
          currencies={options}
        />
        <CurrencySelect
          id="to"
          label="To"
          value={to}
          onChange={(value) => update(from, value, amount)}
          currencies={options}
        />
      </div>
      <button
        type="button"
        onClick={() => update(to, from, amount)}
        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
      >
        Swap currencies
      </button>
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
      <a
        href="https://www.exchangerate-api.com"
        className="inline-block text-xs text-slate-500 underline dark:text-slate-400"
      >
        Rates By Exchange Rate API
      </a>
    </div>
  );
}
