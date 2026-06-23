import type { KpiThreshold } from "@/server/db/schema";

export type ThresholdTone = "green" | "yellow" | "red" | "neutral";

// Lower-is-better metrics (cost per X): at/under green is good, at/under yellow is caution,
// above yellow is bad. Matches the existing Cost/Follow & Cost/Profile-Visit convention.
export function classifyThreshold(
  value: number | null | undefined,
  threshold: KpiThreshold | undefined,
): ThresholdTone {
  if (value === null || value === undefined || !threshold) return "neutral";
  if (value <= threshold.green) return "green";
  if (value <= threshold.yellow) return "yellow";
  return "red";
}
