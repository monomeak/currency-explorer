import { describe, expect, it } from "vitest";
import { convert, formatAmount, formatRate } from "./rates";

describe("currency math", () => {
  it("calculates cross rates without intermediate rounding", () => {
    expect(convert(100, 2, 3)).toBe(150);
    expect(convert(0, 2, 3)).toBe(0);
    expect(convert(12, 1, 1)).toBe(12);
  });
  it("rejects invalid inputs", () => {
    expect(convert(-1, 1, 2)).toBeNull();
    expect(convert(Infinity, 1, 2)).toBeNull();
    expect(convert(2, 0, 2)).toBeNull();
  });
  it("formats values for display", () => {
    expect(formatRate(0.123456789)).toBe("0.12345679");
    expect(formatAmount(100, "USD")).toContain("100.00");
  });
});
