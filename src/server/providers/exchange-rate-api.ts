import "server-only";
import { z } from "zod";

const CODE = /^[A-Z]{3}$/;
const positiveRate = z.number().finite().positive();
const providerResponse = z.object({
  result: z.literal("success"),
  base_code: z.string().regex(CODE),
  time_last_update_unix: z.number().int().nonnegative().max(8_640_000_000_000),
  time_next_update_unix: z.number().int().nonnegative().max(8_640_000_000_000),
  rates: z.record(z.string().regex(CODE), positiveRate),
});

export type LatestRates = {
  base: string;
  rates: Record<string, number>;
  updatedAt: string;
  nextUpdateAt: string;
  source: "ExchangeRate-API";
};

export type RateProviderErrorCode =
  | "INVALID_CURRENCY"
  | "UNSUPPORTED_CURRENCY"
  | "RATE_LIMIT_EXCEEDED"
  | "UPSTREAM_TIMEOUT"
  | "UPSTREAM_API_ERROR";

export class RateProviderError extends Error {
  constructor(public readonly code: RateProviderErrorCode) {
    super(
      {
        INVALID_CURRENCY: "Currency code must have three uppercase letters.",
        UNSUPPORTED_CURRENCY: "This currency is not supported.",
        RATE_LIMIT_EXCEEDED:
          "The rate provider is temporarily limiting requests.",
        UPSTREAM_TIMEOUT: "The rate provider did not respond in time.",
        UPSTREAM_API_ERROR: "Unable to retrieve exchange rates.",
      }[code],
    );
    this.name = "RateProviderError";
  }
}

export async function fetchLatestRates(
  base: string = "USD",
): Promise<LatestRates> {
  if (!CODE.test(base)) throw new RateProviderError("INVALID_CURRENCY");

  let response: Response;
  try {
    response = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 3600 },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      throw new RateProviderError("UPSTREAM_TIMEOUT");
    }
    throw new RateProviderError("UPSTREAM_API_ERROR");
  }

  if (response.status === 429)
    throw new RateProviderError("RATE_LIMIT_EXCEEDED");
  if (response.status === 404)
    throw new RateProviderError("UNSUPPORTED_CURRENCY");
  if (!response.ok) throw new RateProviderError("UPSTREAM_API_ERROR");

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new RateProviderError("UPSTREAM_API_ERROR");
  }
  if (
    typeof body === "object" &&
    body !== null &&
    "result" in body &&
    body.result === "error"
  ) {
    const errorType = "error-type" in body ? body["error-type"] : undefined;
    throw new RateProviderError(
      errorType === "unsupported-code"
        ? "UNSUPPORTED_CURRENCY"
        : "UPSTREAM_API_ERROR",
    );
  }
  const parsed = providerResponse.safeParse(body);
  if (
    !parsed.success ||
    parsed.data.base_code !== base ||
    parsed.data.rates[base] !== 1 ||
    parsed.data.time_next_update_unix <= parsed.data.time_last_update_unix
  ) {
    throw new RateProviderError("UPSTREAM_API_ERROR");
  }

  return {
    base,
    rates: parsed.data.rates,
    updatedAt: new Date(parsed.data.time_last_update_unix * 1000).toISOString(),
    nextUpdateAt: new Date(
      parsed.data.time_next_update_unix * 1000,
    ).toISOString(),
    source: "ExchangeRate-API",
  };
}
