import { describe, expect, it } from "vitest";
import {
  convert,
  crossRate,
  caretAfterFormat,
  formatAmount,
  formatAmountInput,
  formatRate,
  normalizeCode,
  parseAmount,
  rebaseRates,
} from "./rates";

const usd = { USD: 1, KHR: 4000, EUR: 0.8, JPY: 150 };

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
});

describe("cross rates from one USD table", () => {
  it("derives any pair", () => {
    expect(crossRate(usd, "USD", "KHR")).toBe(4000);
    expect(crossRate(usd, "KHR", "USD")).toBe(1 / 4000);
    expect(crossRate(usd, "EUR", "KHR")).toBe(5000);
    expect(crossRate(usd, "JPY", "JPY")).toBe(1);
  });
  it("returns undefined for missing codes", () => {
    expect(crossRate(usd, "USD", "XYZ")).toBeUndefined();
    expect(crossRate(usd, "XYZ", "USD")).toBeUndefined();
  });
  it("rebases the table", () => {
    expect(rebaseRates(usd, "EUR")).toEqual({
      USD: 1.25,
      KHR: 5000,
      EUR: 1,
      JPY: 187.5,
    });
    expect(rebaseRates(usd, "XYZ")).toBeUndefined();
  });
});

describe("input parsing", () => {
  it("normalizes currency codes", () => {
    expect(normalizeCode("usd")).toBe("USD");
    expect(normalizeCode(" khr ")).toBe("KHR");
    expect(normalizeCode("US")).toBeNull();
    expect(normalizeCode("javascript:")).toBeNull();
    expect(normalizeCode(null)).toBeNull();
  });
  it("parses amounts with separators", () => {
    expect(parseAmount("1,250.50")).toBe(1250.5);
    expect(parseAmount("0")).toBe(0);
    expect(parseAmount(".5")).toBe(0.5);
    expect(parseAmount("10 000")).toBe(10000);
  });
  it("rejects invalid amounts", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount(".")).toBeNull();
    expect(parseAmount("-5")).toBeNull();
    expect(parseAmount("1e5")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("1.2.3")).toBeNull();
  });
});

describe("formatting", () => {
  it("formats rates", () => {
    expect(formatRate(0.123456789)).toBe("0.12345679");
  });
  it("uses each currency's minor unit", () => {
    expect(formatAmount(100, "USD")).toBe("$100.00");
    expect(formatAmount(1234.5, "JPY")).toBe("¥1,235");
  });
  it("keeps small converted amounts visible", () => {
    expect(formatAmount(1 / 4000, "USD")).toBe("$0.00025");
    expect(formatAmount(0.5, "USD")).toBe("$0.50");
    expect(formatAmount(0, "USD")).toBe("$0.00");
  });
});

describe("amount input formatting", () => {
  it("groups thousands while typing", () => {
    expect(formatAmountInput("10000")).toBe("10,000");
    expect(formatAmountInput("100000")).toBe("100,000");
    expect(formatAmountInput("1234567.891")).toBe("1,234,567.891");
    expect(formatAmountInput("1,0000")).toBe("10,000");
  });
  it("keeps partial input and drops invalid characters", () => {
    expect(formatAmountInput("12.")).toBe("12.");
    expect(formatAmountInput("0.50")).toBe("0.50");
    expect(formatAmountInput(".5")).toBe(".5");
    expect(formatAmountInput("007")).toBe("7");
    expect(formatAmountInput("-1a2.3.4")).toBe("12.34");
    expect(formatAmountInput("")).toBe("");
  });
  it("keeps the caret after the same digit", () => {
    // Typed "1000|0" → "10,00|0"
    expect(caretAfterFormat("10000", 4, "10,000")).toBe(5);
    // Caret at the end stays at the end.
    expect(caretAfterFormat("100000", 6, "100,000")).toBe(7);
    // Deleting a digit: "10,0|00" after backspace on "10,00|00".
    expect(caretAfterFormat("10,000", 4, "10,000")).toBe(4);
    expect(caretAfterFormat("5", 0, "5")).toBe(0);
  });
});
