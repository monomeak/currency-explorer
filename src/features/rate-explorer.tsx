"use client";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { CurrencySelect } from "@/components/currency-select";
import { DataState } from "@/components/data-state";
import { fallbackCurrencies, useCurrencies, useUsdRates } from "@/lib/queries";
import { formatRate, normalizeCode, rebaseRates } from "@/lib/rates";
import { useSyncSearchParams } from "@/lib/url-state";

type Row = { code: string; name: string; rate: number; inverse: number };
const helper = createColumnHelper<Row>();
const columns = [
  helper.accessor("name", {
    header: "Currency",
    cell: (info) => info.getValue(),
  }),
  helper.accessor("code", { header: "Code", cell: (info) => info.getValue() }),
  helper.accessor("rate", {
    header: "Exchange rate",
    cell: (info) => formatRate(info.getValue()),
  }),
  helper.accessor("inverse", {
    header: "Inverse rate",
    cell: (info) => formatRate(info.getValue()),
  }),
];
export function RateExplorer() {
  const params = useSearchParams();
  const [baseState, setBase] = useState(
    () => normalizeCode(params.get("base")) ?? "USD",
  );
  const [search, setSearch] = useState(() => params.get("q") ?? "");
  const currencies = useCurrencies();
  const rates = useUsdRates();
  const base =
    currencies.data &&
    !currencies.data.data.some((item) => item.code === baseState)
      ? "USD"
      : baseState;
  useSyncSearchParams({ base, q: search });
  const names = useMemo(
    () => new Map(currencies.data?.data.map((item) => [item.code, item.name])),
    [currencies.data],
  );
  const data = useMemo(
    () =>
      Object.entries((rates.data && rebaseRates(rates.data.rates, base)) ?? {})
        .filter(([code]) => code !== base)
        .map(([code, rate]) => ({
          code,
          name: names.get(code) ?? code,
          rate,
          inverse: 1 / rate,
        })),
    [rates.data, names, base],
  );
  const table = useReactTable({
    data,
    columns,
    state: { globalFilter: search },
    onGlobalFilterChange: setSearch,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const options = currencies.data?.data ?? fallbackCurrencies;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 sm:items-end dark:border-slate-800 dark:bg-slate-900">
        <CurrencySelect
          id="base"
          label="Base currency"
          value={base}
          onChange={setBase}
          currencies={options}
        />
        <div className="space-y-2">
          <label htmlFor="search" className="text-sm font-medium">
            Search currency
          </label>
          <input
            id="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Code or name"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>
      {rates.isPending ? (
        <DataState message="Loading exchange rates…" />
      ) : rates.isError ? (
        <DataState
          message={rates.error.message}
          retry={() => rates.refetch()}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {table.getHeaderGroups().map((group) => (
                  <tr key={group.id}>
                    {group.headers.map((header) => (
                      <th
                        key={header.id}
                        scope="col"
                        className="px-5 py-4"
                        aria-sort={
                          header.column.getIsSorted() === "asc"
                            ? "ascending"
                            : header.column.getIsSorted() === "desc"
                              ? "descending"
                              : "none"
                        }
                      >
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="font-semibold"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}{" "}
                          {header.column.getIsSorted() === "asc"
                            ? "↑"
                            : header.column.getIsSorted() === "desc"
                              ? "↓"
                              : ""}
                        </button>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-slate-100 dark:border-slate-800"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-5 py-4 tabular-nums">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {table.getRowModel().rows.length === 0 && (
              <p className="p-6 text-sm text-slate-500">
                No matching currencies.
              </p>
            )}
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
    </div>
  );
}
