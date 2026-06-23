import { and, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { breakdownSnapshots } from "@/server/db/schema";
import type { BreakdownDimension } from "@/server/meta/insights";

export interface BreakdownRow {
  dimensionValue: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  resultValue: number | null;
}

// Breakdown snapshots come from periodic pulls (not a UI-date-range-driven series),
// so we always show the most recently fetched snapshot window rather than trying to
// match the Overview tab's date range.
export function getLatestBreakdown(projectId: string, dimension: BreakdownDimension): BreakdownRow[] {
  const rows = db
    .select()
    .from(breakdownSnapshots)
    .where(and(eq(breakdownSnapshots.projectId, projectId), eq(breakdownSnapshots.dimension, dimension)))
    .all();
  if (!rows.length) return [];

  const latestFetchedAt = Math.max(...rows.map((r) => r.fetchedAt.getTime()));
  const latestRows = rows.filter((r) => r.fetchedAt.getTime() === latestFetchedAt);

  return latestRows
    .map((r) => ({
      dimensionValue: r.dimensionValue,
      spend: r.spend,
      impressions: r.impressions,
      reach: r.reach,
      clicks: r.clicks,
      resultValue: r.resultValue,
    }))
    .sort((a, b) => b.spend - a.spend);
}
