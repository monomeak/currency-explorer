"use client";
import { useQuery } from "@tanstack/react-query";
import { loadCurrencies, loadRates, type Currency } from "@/lib/api-client";

/**
 * Every pair in the app is derived from one USD-based table, so switching or
 * reversing currencies never needs another request. The provider publishes
 * daily, so the cached table stays fresh until its announced next update.
 */
export function useUsdRates() {
  return useQuery({
    queryKey: ["rates", { base: "USD" }],
    queryFn: ({ signal }) => loadRates("USD", signal),
    staleTime: (query) => {
      const next = query.state.data?.nextUpdateAt;
      const remaining = next ? Date.parse(next) - Date.now() : 0;
      return Math.max(5 * 60_000, remaining);
    },
  });
}

export function useCurrencies() {
  return useQuery({
    queryKey: ["currencies"],
    queryFn: ({ signal }) => loadCurrencies(signal),
    staleTime: 24 * 60 * 60_000,
  });
}

export const fallbackCurrencies: Currency[] = [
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
  { code: "EUR", name: "Euro", latestSupported: true, historySupported: true },
];
