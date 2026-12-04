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
export function formatRate(value: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: value < 1 ? 8 : 4,
  }).format(value);
}
export function formatAmount(value: number, code: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${formatRate(value)} ${code}`;
  }
}
