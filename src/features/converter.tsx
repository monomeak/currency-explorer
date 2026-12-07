"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRightLeft, Check, Copy } from "lucide-react";
import { CurrencySelect } from "@/components/currency-select";
import { DataState } from "@/components/data-state";
import { fallbackCurrencies, useCurrencies, useUsdRates } from "@/lib/queries";
import { useSyncSearchParams } from "@/lib/url-state";
import {
  convert,
  crossRate,
  formatAmount,
  formatRate,
  normalizeCode,
  caretAfterFormat,
  formatAmountInput,
  parseAmount,
} from "@/lib/rates";

const DEFAULT_FROM = "USD";
const DEFAULT_TO = "KHR";
const DEFAULT_AMOUNT = "100";

type CopyState = "idle" | "copied" | "failed";

export function Converter() {
  const params = useSearchParams();
  const [fromState, setFrom] = useState(
    () => normalizeCode(params.get("from")) ?? DEFAULT_FROM,
  );
  const [toState, setTo] = useState(
    () => normalizeCode(params.get("to")) ?? DEFAULT_TO,
  );
  const [amount, setAmount] = useState(() => {
    const initial = params.get("amount");
    return formatAmountInput(
      initial !== null && parseAmount(initial) !== null
        ? initial
        : DEFAULT_AMOUNT,
    );
  });
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const currencies = useCurrencies();
  const rates = useUsdRates();
  const options = currencies.data?.data ?? fallbackCurrencies;

  // Codes from the URL that the provider does not list fall back to defaults.
  const known = currencies.data
    ? new Set(currencies.data.data.map((item) => item.code))
    : null;
  const from = known && !known.has(fromState) ? DEFAULT_FROM : fromState;
  const to = known && !known.has(toState) ? DEFAULT_TO : toState;

  // Keep the URL free of separators: ?amount=10000
  useSyncSearchParams({ from, to, amount: amount.replace(/,/g, "") });

  // Restore the caret after separators are inserted or removed.
  const amountInput = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (pendingCaret.current === null || !amountInput.current) return;
    amountInput.current.setSelectionRange(
      pendingCaret.current,
      pendingCaret.current,
    );
    pendingCaret.current = null;
  }, [amount]);
  function changeAmount(event: React.ChangeEvent<HTMLInputElement>) {
    const typed = event.target.value;
    const formatted = formatAmountInput(typed);
    pendingCaret.current = caretAfterFormat(
      typed,
      event.target.selectionStart ?? typed.length,
      formatted,
    );
    setAmount(formatted);
  }

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const numeric = parseAmount(amount);
  const rate = rates.data ? crossRate(rates.data.rates, from, to) : undefined;
  const result =
    numeric !== null && rate !== undefined ? convert(numeric, 1, rate) : null;
  const formattedResult = result === null ? null : formatAmount(result, to);

  async function copyResult() {
    if (formattedResult === null) return;
    try {
      await navigator.clipboard.writeText(formattedResult);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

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
          onChange={setFrom}
          currencies={options}
        />
        <button
          type="button"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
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
          onChange={setTo}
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
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          ref={amountInput}
          onChange={changeAmount}
          aria-invalid={numeric === null}
          aria-describedby={numeric === null ? "amount-error" : undefined}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-lg tabular-nums outline-none focus:border-teal-600 aria-invalid:border-red-500 dark:border-slate-700 dark:bg-slate-900"
        />
        {numeric === null && (
          <p id="amount-error" role="alert" className="text-sm text-red-600">
            Enter an amount, for example 1,250.50.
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
          <p
            className="mt-2 text-3xl font-semibold tracking-tight tabular-nums"
            aria-live="polite"
          >
            {formattedResult ?? "—"}
          </p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            1 {from} = {formatRate(rate)} {to} · 1 {to} = {formatRate(1 / rate)}{" "}
            {from}
          </p>
          {from === "USD" && to === "KHR" && (
            <p className="mt-2 text-sm font-medium text-teal-900 dark:text-teal-200">
              To get 1 USD at this reference rate, pay {formatRate(rate)} KHR.
              An exchange counter may charge more.
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {rates.data.source} · Updated{" "}
            {new Date(rates.data.updatedAt).toLocaleString()} · Next update{" "}
            {new Date(rates.data.nextUpdateAt).toLocaleString()}
          </p>
          <button
            type="button"
            disabled={formattedResult === null}
            onClick={copyResult}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 underline disabled:opacity-50 dark:text-teal-300"
          >
            {copyState === "copied" ? (
              <Check size={15} aria-hidden />
            ) : (
              <Copy size={15} aria-hidden />
            )}
            {copyState === "copied"
              ? "Copied"
              : copyState === "failed"
                ? "Copy failed — select the amount instead"
                : "Copy result"}
          </button>
          <span className="sr-only" aria-live="polite">
            {copyState === "copied" ? `Copied ${formattedResult}` : ""}
          </span>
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
