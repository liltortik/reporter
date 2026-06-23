import { and, eq, gte, lte } from "drizzle-orm";
import { db } from "@/server/db";
import { campaignDailyMetrics } from "@/server/db/schema";
import type { DateRange } from "@/lib/dateRange";
import { getProject } from "./overview";

export interface CampaignSummary {
  campaignId: string;
  name: string;
  objective: string | null;
  status: string | null;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  pageEngagement: number;
  videoViews: number;
  kpis: { label: string; value: number | null }[];
}

export function getCampaignSummaries(projectId: string, range: DateRange): CampaignSummary[] {
  const project = getProject(projectId);
  if (!project) return [];

  const rows = db
    .select()
    .from(campaignDailyMetrics)
    .where(
      and(
        eq(campaignDailyMetrics.projectId, projectId),
        gte(campaignDailyMetrics.date, range.since),
        lte(campaignDailyMetrics.date, range.until),
      ),
    )
    .all();

  const byCampaign = new Map<string, typeof rows>();
  for (const row of rows) {
    if (!byCampaign.has(row.campaignId)) byCampaign.set(row.campaignId, []);
    byCampaign.get(row.campaignId)!.push(row);
  }

  const summaries: CampaignSummary[] = [];
  for (const [campaignId, campRows] of byCampaign) {
    const last = campRows[campRows.length - 1];
    const name = last.campaignName;
    const override = project.kpiConfig.campaignOverrides[name];
    const kpiLabels = override ? override.kpis.map((k) => k.metricKey) : [project.kpiConfig.primaryKpi];

    const spend = campRows.reduce((a, r) => a + r.spend, 0);
    const impressions = campRows.reduce((a, r) => a + r.impressions, 0);
    const reach = campRows.reduce((a, r) => a + r.reach, 0);
    const clicks = campRows.reduce((a, r) => a + r.clicks, 0);
    const pageEngagement = campRows.reduce((a, r) => a + r.pageEngagement, 0);
    const videoViews = campRows.reduce((a, r) => a + r.videoViews, 0);

    const kpis = kpiLabels.map((label) => {
      if (label === "Impressions") return { label, value: impressions };
      if (label === "Video Views") return { label, value: videoViews };
      const hasAny = campRows.some((r) => r.resultsJson && label in r.resultsJson);
      const value = hasAny ? campRows.reduce((a, r) => a + (r.resultsJson?.[label] ?? 0), 0) : null;
      return { label, value };
    });

    summaries.push({
      campaignId,
      name,
      objective: last.objective,
      status: last.status,
      spend,
      impressions,
      reach,
      clicks,
      pageEngagement,
      videoViews,
      kpis,
    });
  }
  return summaries.sort((a, b) => b.spend - a.spend);
}
