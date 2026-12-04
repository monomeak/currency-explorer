import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { getHistoricalCurrencies, getHistory } from "./frankfurter-api";

afterEach(() => vi.unstubAllGlobals());
describe("Frankfurter adapter", () => {
  it("filters supported fiat currencies", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify([
            { iso_code: "USD", name: "US Dollar", type: "currency" },
            { iso_code: "AAVE", name: "Aave", type: "crypto" },
          ]),
        ),
      ),
    );
    expect([...(await getHistoricalCurrencies())]).toEqual(["USD"]);
  });
  it("keeps only actual observations", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify([
              { date: "2026-01-02", base: "USD", quote: "EUR", rate: 0.9 },
            ]),
          ),
        ),
    );
    const result = await getHistory("USD", "EUR", "2026-01-01", "2026-01-04");
    expect(result.rates).toEqual([{ date: "2026-01-02", rate: 0.9 }]);
  });
  it("rejects unexpected provider rows", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify([
              { date: "2026-01-02", base: "USD", quote: "JPY", rate: 150 },
            ]),
          ),
        ),
    );
    await expect(
      getHistory("USD", "EUR", "2026-01-01", "2026-01-04"),
    ).rejects.toMatchObject({ code: "UPSTREAM_API_ERROR" });
  });
});
