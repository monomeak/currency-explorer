export function estimateBuySell(midRate: number, spreadPercent: number) {
  if (
    !Number.isFinite(midRate) ||
    midRate <= 0 ||
    !Number.isFinite(spreadPercent) ||
    spreadPercent < 0 ||
    spreadPercent > 25
  )
    return null;
  const offset = spreadPercent / 100;
  return { sellRate: midRate * (1 - offset), buyRate: midRate * (1 + offset) };
}
