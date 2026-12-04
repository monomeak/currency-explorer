import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { fetchLatestRates, RateProviderError } from "./exchange-rate-api";

const fixture = {
  result: "success",
  base_code: "USD",
  time_last_update_unix: 1764547200,
  time_next_update_unix: 1764633600,
  rates: { USD: 1, KHR: 4000 },
};

afterEach(() => vi.unstubAllGlobals());

describe("ExchangeRate-API adapter", () => {
  it("normalizes a validated response and configures caching", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(fixture)));
    vi.stubGlobal("fetch", fetchMock);
    const rates = await fetchLatestRates("USD");
    expect(rates).toEqual({
      base: "USD",
      rates: fixture.rates,
      updatedAt: "2025-12-01T00:00:00.000Z",
      nextUpdateAt: "2025-12-02T00:00:00.000Z",
      source: "ExchangeRate-API",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://open.er-api.com/v6/latest/USD",
      expect.objectContaining({
        next: { revalidate: 3600 },
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it("rejects malformed input before fetching", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchLatestRates("../../foo")).rejects.toMatchObject({
      code: "INVALID_CURRENCY",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [429, "RATE_LIMIT_EXCEEDED"],
    [404, "UNSUPPORTED_CURRENCY"],
    [500, "UPSTREAM_API_ERROR"],
  ])("maps HTTP %s to %s", async (status, code) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status })),
    );
    await expect(fetchLatestRates()).rejects.toMatchObject({ code });
  });

  it("rejects malformed provider data", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({ ...fixture, rates: { USD: 1, KHR: -1 } }),
          ),
        ),
    );
    await expect(fetchLatestRates()).rejects.toBeInstanceOf(RateProviderError);
  });

  it("maps timeout errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError")),
    );
    await expect(fetchLatestRates()).rejects.toMatchObject({
      code: "UPSTREAM_TIMEOUT",
    });
  });
});
