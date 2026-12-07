export function convert(
  amount: number,
  sourceRate: number,
  targetRate: number,
) {
  if (
    ![amount, sourceRate, targetRate].every(Number.isFinite) ||
    amount < 0 ||
    sourceRate <= 0 ||
    targetRate <= 0
  )
    return null;
  return (amount * targetRate) / sourceRate;
}

/**
 * Rate for 1 `from` in `to`, derived from a table quoted against one base
 * (for example USD). Returns undefined when either side is missing.
 */
export function crossRate(
  rates: Record<string, number>,
  from: string,
  to: string,
) {
  const source = rates[from];
  const target = rates[to];
  if (source === undefined || target === undefined) return undefined;
  return convert(1, source, target) ?? undefined;
}

/** Re-express a rate table so that `base` equals 1. */
export function rebaseRates(rates: Record<string, number>, base: string) {
  const pivot = rates[base];
  if (pivot === undefined || pivot <= 0) return undefined;
  return Object.fromEntries(
    Object.entries(rates).map(([code, rate]) => [code, rate / pivot]),
  );
}

/** Uppercase a three-letter code, or return null when it is malformed. */
export function normalizeCode(value: string | null | undefined) {
  const code = value?.trim().toUpperCase();
  return code && /^[A-Z]{3}$/.test(code) ? code : null;
}

/** Parse a user-typed amount, allowing thousands separators and spaces. */
export function parseAmount(value: string) {
  const cleaned = value.replace(/[,\s]/g, "");
  if (!/^\d*\.?\d*$/.test(cleaned) || cleaned === "" || cleaned === ".")
    return null;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : null;
}

/**
 * Format text typed into the amount box with thousands separators while
 * keeping what the user is mid-way through typing ("12." or "0.50").
 * Characters other than digits and the first decimal point are dropped.
 */
export function formatAmountInput(value: string) {
  const cleaned = value.replace(/[^\d.]/g, "");
  const dot = cleaned.indexOf(".");
  const whole = dot === -1 ? cleaned : cleaned.slice(0, dot);
  const fraction =
    dot === -1 ? "" : `.${cleaned.slice(dot + 1).replace(/\./g, "")}`;
  // Drop leading zeros ("007" → "7") but keep a single "0" before a decimal.
  const trimmed = whole.replace(/^0+(?=\d)/, "");
  return `${trimmed.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${fraction}`;
}

/**
 * Caret position in `formatted` that sits after the same number of digits
 * and decimal points as `caret` does in `typed`, so inserted commas do not
 * push the cursor around.
 */
export function caretAfterFormat(
  typed: string,
  caret: number,
  formatted: string,
) {
  const significant = typed.slice(0, caret).replace(/[^\d.]/g, "").length;
  if (significant === 0) return 0;
  let seen = 0;
  for (let index = 0; index < formatted.length; index++) {
    if (formatted[index] !== ",") seen++;
    if (seen === significant) return index + 1;
  }
  return formatted.length;
}

export function formatRate(value: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: value < 1 ? 8 : 4,
  }).format(value);
}

/**
 * Fraction digits that keep small non-zero values visible: at least three
 * significant digits below 1, capped at 8 decimals.
 */
function smallValueDigits(value: number) {
  const size = Math.abs(value);
  if (size === 0 || size >= 1) return 0;
  return Math.min(8, 2 - Math.floor(Math.log10(size)));
}

export function formatAmount(value: number, code: string) {
  const extra = smallValueDigits(value);
  try {
    // The currency's own minor unit: 2 for USD, 0 for JPY, 3 for BHD.
    const minor =
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: code,
      }).resolvedOptions().maximumFractionDigits ?? 2;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: minor,
      maximumFractionDigits: Math.max(minor, extra),
    }).format(value);
  } catch {
    const digits = Math.max(2, extra);
    return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(value)} ${code}`;
  }
}
