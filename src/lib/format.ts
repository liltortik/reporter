export function fmtUSD(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Math.abs(value) < 100 ? 2 : 0,
  }).format(value);
}

export function fmtInt(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

export function fmtPercent(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined) return "—";
  return `${(value * 100).toFixed(digits)}%`;
}

export function fmtDelta(
  current: number | null | undefined,
  prior: number | null | undefined,
): { pct: number | null; label: string } {
  if (current === null || current === undefined || prior === null || prior === undefined || prior === 0) {
    return { pct: null, label: "vs prior: —" };
  }
  const pct = (current - prior) / Math.abs(prior);
  const sign = pct > 0 ? "+" : "";
  return { pct, label: `${sign}${(pct * 100).toFixed(1)}% vs prior` };
}
