"use client";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useState } from "react";
import { CurrencySelect } from "@/components/currency-select";
import { DataState } from "@/components/data-state";
import { loadHistory } from "@/lib/api-client";
import { fallbackCurrencies, useCurrencies } from "@/lib/queries";
import { formatRate, normalizeCode } from "@/lib/rates";
import { useSyncSearchParams } from "@/lib/url-state";

const PERIODS = [7, 30, 90, 180, 365];
const DAY = 86_400_000;
const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);
const isDate = (value: string | null): value is string =>
  value !== null &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value));

export function HistoryExplorer() {
  const params = useSearchParams();
  const [today] = useState(() => isoDate(Date.now()));
  const [fromState, setFrom] = useState(
    () => normalizeCode(params.get("from")) ?? "USD",
  );
  const [toState, setTo] = useState(
    () => normalizeCode(params.get("to")) ?? "EUR",
  );
  const [days, setDays] = useState(() => {
    const period = params.get("period");
    if (period === "custom") return 0;
    return PERIODS.includes(Number(period)) ? Number(period) : 30;
  });
  // A custom range starts as the last 30 days so it always has observations.
  const [customStart, setCustomStart] = useState(() => {
    const start = params.get("start");
    return isDate(start) ? start : isoDate(Date.parse(today) - 30 * DAY);
  });
  const [customEnd, setCustomEnd] = useState(() => {
    const end = params.get("end");
    return isDate(end) ? end : today;
  });
  const endDate = days === 0 ? customEnd : today;
  const startDate =
    days === 0 ? customStart : isoDate(Date.parse(today) - days * DAY);
  const validRange =
    startDate <= endDate &&
    endDate <= today &&
    Date.parse(endDate) - Date.parse(startDate) <= 366 * 86400000;
  const currencies = useCurrencies();
  const options =
    currencies.data?.data.filter((currency) => currency.historySupported) ??
    fallbackCurrencies.filter((currency) => currency.historySupported);
  const supported = (code: string) =>
    !currencies.data || options.some((item) => item.code === code);
  const from = supported(fromState) ? fromState : "USD";
  const to = supported(toState) ? toState : "EUR";
  useSyncSearchParams({
    from,
    to,
    period: days === 0 ? "custom" : String(days),
    start: days === 0 ? customStart : "",
    end: days === 0 ? customEnd : "",
  });
  const history = useQuery({
    queryKey: ["rates", "history", { from, to, startDate, endDate }],
    queryFn: ({ signal }) => loadHistory(from, to, startDate, endDate, signal),
    enabled:
      validRange &&
      from !== to &&
      options.some((item) => item.code === from) &&
      options.some((item) => item.code === to),
  });
  const values = history.data?.rates.map((item) => item.rate) ?? [];
  const first = values[0];
  const last = values.at(-1);
  const change = first && last ? ((last - first) / first) * 100 : null;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <CurrencySelect
          id="history-from"
          label="From"
          value={from}
          onChange={setFrom}
          currencies={options}
        />
        <CurrencySelect
          id="history-to"
          label="To"
          value={to}
          onChange={setTo}
          currencies={options}
        />
        <div className="space-y-2">
          <label htmlFor="period" className="text-sm font-medium">
            Period
          </label>
          <select
            id="period"
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
          >
            {PERIODS.map((value) => (
              <option key={value} value={value}>
                {value} days
              </option>
            ))}
            <option value={0}>Custom range</option>
          </select>
        </div>
        {days === 0 && (
          <>
            <div className="space-y-2">
              <label htmlFor="start-date" className="text-sm font-medium">
                Start date
              </label>
              <input
                id="start-date"
                type="date"
                value={customStart}
                max={today}
                onChange={(event) => setCustomStart(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="end-date" className="text-sm font-medium">
                End date
              </label>
              <input
                id="end-date"
                type="date"
                value={customEnd}
                max={today}
                onChange={(event) => setCustomEnd(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </>
        )}
      </div>
      {!validRange ? (
        <DataState message="Choose a valid date range of up to one year." />
      ) : from === to ? (
        <DataState message="Choose two different currencies." />
      ) : history.isPending ? (
        <DataState message="Loading historical observations…" />
      ) : history.isError ? (
        <DataState
          message={history.error.message}
          retry={() => history.refetch()}
        />
      ) : values.length === 0 ? (
        <DataState message="No historical observations are available for this pair and period." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              [
                "Change",
                change === null
                  ? "—"
                  : `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`,
              ],
              ["High", formatRate(Math.max(...values))],
              ["Low", formatRate(Math.min(...values))],
              [
                "Average",
                formatRate(
                  values.reduce((sum, value) => sum + value, 0) / values.length,
                ),
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-2 text-xl font-semibold tabular-nums">
                  {value}
                </p>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div
              className="h-72 text-slate-500 dark:text-slate-400 dark:[&_.recharts-line-curve]:stroke-teal-300"
              role="img"
              aria-label={`Historical ${from} to ${to} rate chart`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history.data.rates}>
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "currentColor" }}
                    stroke="currentColor"
                    minTickGap={30}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fontSize: 11, fill: "currentColor" }}
                    stroke="currentColor"
                    tickFormatter={(value: number) => formatRate(value)}
                    width={72}
                  />
                  <Tooltip
                    formatter={(value) => [
                      typeof value === "number" ? formatRate(value) : value,
                      `1 ${from} in ${to}`,
                    ]}
                    contentStyle={{
                      background: "var(--popover)",
                      color: "var(--popover-foreground)",
                      border: "1px solid var(--border)",
                      borderRadius: "0.75rem",
                    }}
                    labelStyle={{ color: "var(--popover-foreground)" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#0f766e"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th scope="col" className="p-4">
                    Date
                  </th>
                  <th scope="col" className="p-4">
                    Rate ({from}/{to})
                  </th>
                </tr>
              </thead>
              <tbody>
                {history.data.rates.map(({ date, rate }) => (
                  <tr
                    key={date}
                    className="border-t border-slate-100 dark:border-slate-800"
                  >
                    <td className="p-4">{date}</td>
                    <td className="p-4 tabular-nums">{formatRate(rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500">
            Source: Frankfurter. Observations may omit days without published
            rates.
          </p>
        </>
      )}
    </div>
  );
}
