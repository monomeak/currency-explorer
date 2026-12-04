import "server-only";
import { fetchLatestRates } from "../providers/exchange-rate-api";
import { getHistoricalCurrencies } from "../providers/frankfurter-api";

export async function getCurrencies() {
  const [latest, history] = await Promise.all([
    fetchLatestRates("USD"),
    getHistoricalCurrencies(),
  ]);
  const names = new Intl.DisplayNames(["en"], { type: "currency" });
  return Object.keys(latest.rates)
    .sort()
    .map((code) => ({
      code,
      name: names.of(code) ?? code,
      latestSupported: true,
      historySupported: history.has(code),
    }));
}
