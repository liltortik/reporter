import { and, eq, gte, lte } from "drizzle-orm";
import { db } from "@/server/db";
import { adMetrics } from "@/server/db/schema";
import type { DateRange } from "@/lib/dateRange";

export interface CreativeSummary {
  adId: string;
  adName: string;
  campaignId: string;
  thumbnailUrl: string | null;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number | null;
  resultValue: number | null;
  resultType: string | null;
  costPerResult: number | null;
}

export function getCreativeSummaries(projectId: string, range: DateRange): CreativeSummary[] {
  const rows = db
    .select()
    .from(adMetrics)
    .where(and(eq(adMetrics.projectId, projectId), gte(adMetrics.date, range.since), lte(adMetrics.date, range.until)))
    .all();

  const byAd = new Map<string, typeof rows>();
  for (const row of rows) {
    if (!byAd.has(row.adId)) byAd.set(row.adId, []);
    byAd.get(row.adId)!.push(row);
  }

  const summaries: CreativeSummary[] = [];
  for (const [adId, adRows] of byAd) {
    const last = adRows[adRows.length - 1];
    const spend = adRows.reduce((a, r) => a + r.spend, 0);
    const impressions = adRows.reduce((a, r) => a + r.impressions, 0);
    const clicks = adRows.reduce((a, r) => a + r.clicks, 0);
    const hasResult = adRows.some((r) => r.resultValue !== null);
    const resultValue = hasResult ? adRows.reduce((a, r) => a + (r.resultValue ?? 0), 0) : null;

    summaries.push({
      adId,
      adName: last.adName,
      campaignId: last.campaignId,
      thumbnailUrl: last.thumbnailUrl,
      spend,
      impressions,
      clicks,
      ctr: impressions ? clicks / impressions : null,
      resultValue,
      resultType: last.resultType,
      costPerResult: resultValue ? spend / resultValue : null,
    });
  }
  return summaries.sort((a, b) => b.spend - a.spend);
}
