import type { LatestRates } from "@/server/providers/exchange-rate-api";
export type Currency = {
  code: string;
  name: string;
  latestSupported: boolean;
  historySupported: boolean;
};
export type History = {
  from: string;
  to: string;
  startDate: string;
  endDate: string;
  rates: { date: string; rate: number }[];
  source: "Frankfurter";
};

async function get<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      typeof body?.message === "string"
        ? body.message
        : "Unable to load rates.",
    );
  }
  return response.json() as Promise<T>;
}
export const loadRates = (base: string, signal?: AbortSignal) =>
  get<LatestRates>(`/api/rates?base=${encodeURIComponent(base)}`, signal);
export const loadCurrencies = (signal?: AbortSignal) =>
  get<{ data: Currency[] }>("/api/currencies", signal);
export const loadHistory = (
  from: string,
  to: string,
  startDate: string,
  endDate: string,
  signal?: AbortSignal,
) =>
  get<History>(
    `/api/rates/history?${new URLSearchParams({ from, to, startDate, endDate })}`,
    signal,
  );
