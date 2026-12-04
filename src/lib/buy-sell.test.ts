import { describe, expect, it } from "vitest";
import { estimateBuySell } from "./buy-sell";
describe("buy and sell estimate", () => {
  it("places the customer sell rate below and buy rate above the midpoint", () => {
    expect(estimateBuySell(4000, 1)).toEqual({ sellRate: 3960, buyRate: 4040 });
  });
  it("rejects invalid assumptions", () => {
    expect(estimateBuySell(4000, -1)).toBeNull();
    expect(estimateBuySell(4000, 26)).toBeNull();
    expect(estimateBuySell(Infinity, 1)).toBeNull();
  });
});
