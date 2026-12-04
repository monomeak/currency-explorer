"use client";
import { useQuery } from "@tanstack/react-query";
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
import { loadCurrencies, loadHistory } from "@/lib/api-client";
import { formatRate } from "@/lib/rates";

export function HistoryExplorer() {
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EUR");
  const [days, setDays] = useState(30);
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const [customStart, setCustomStart] = useState(today);
  const [customEnd, setCustomEnd] = useState(today);
  const endDate = days === 0 ? customEnd : today;
  const startDate =
    days === 0
      ? customStart
      : new Date(Date.parse(today) - days * 86400000)
          .toISOString()
          .slice(0, 10);
  const validRange =
    startDate <= endDate &&
    endDate <= today &&
    Date.parse(endDate) - Date.parse(startDate) <= 366 * 86400000;
  const currencies = useQuery({
    queryKey: ["currencies"],
    queryFn: ({ signal }) => loadCurrencies(signal),
  });
  const options = currencies.data?.data.filter(
    (currency) => currency.historySupported,
  ) ?? [
    {
      code: "USD",
      name: "US Dollar",
      latestSupported: true,
      historySupported: true,
    },
    {
      code: "EUR",
      name: "Euro",
      latestSupported: true,
      historySupported: true,
    },
  ];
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
            {[7, 30, 90, 180, 365].map((value) => (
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
              className="h-72"
              role="img"
              aria-label={`Historical ${from} to ${to} rate chart`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history.data.rates}>
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    minTickGap={30}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fontSize: 11 }}
                    width={60}
                  />
                  <Tooltip />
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
