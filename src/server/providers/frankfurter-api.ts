import "server-only";
import { z } from "zod";
import { RateProviderError } from "./exchange-rate-api";

const currency = z.object({
  iso_code: z.string(),
  name: z.string(),
  type: z.string(),
});
const observation = z.object({
  date: z.iso.date(),
  base: z.string(),
  quote: z.string(),
  rate: z.number().finite().positive(),
});

async function getJson(url: string, revalidate: number): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate },
    });
  } catch (error) {
    throw new RateProviderError(
      error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError")
        ? "UPSTREAM_TIMEOUT"
        : "UPSTREAM_API_ERROR",
    );
  }
  if (response.status === 429)
    throw new RateProviderError("RATE_LIMIT_EXCEEDED");
  if (!response.ok) throw new RateProviderError("UPSTREAM_API_ERROR");
  try {
    return await response.json();
  } catch {
    throw new RateProviderError("UPSTREAM_API_ERROR");
  }
}

export async function getHistoricalCurrencies() {
  const parsed = z
    .array(currency)
    .safeParse(
      await getJson("https://api.frankfurter.dev/v2/currencies", 86400),
    );
  if (!parsed.success) throw new RateProviderError("UPSTREAM_API_ERROR");
  return new Set(
    parsed.data
      .filter(
        (item) => item.type === "currency" && /^[A-Z]{3}$/.test(item.iso_code),
      )
      .map((item) => item.iso_code),
  );
}

export async function getHistory(
  from: string,
  to: string,
  startDate: string,
  endDate: string,
) {
  const url = new URL("https://api.frankfurter.dev/v2/rates");
  url.search = new URLSearchParams({
    base: from,
    quotes: to,
    from: startDate,
    to: endDate,
  }).toString();
  const today = new Date().toISOString().slice(0, 10);
  const parsed = z
    .array(observation)
    .safeParse(await getJson(url.toString(), endDate < today ? 86400 : 3600));
  if (
    !parsed.success ||
    parsed.data.some((row) => row.base !== from || row.quote !== to)
  )
    throw new RateProviderError("UPSTREAM_API_ERROR");
  return {
    from,
    to,
    startDate,
    endDate,
    rates: parsed.data.map(({ date, rate }) => ({ date, rate })),
    source: "Frankfurter" as const,
  };
}
