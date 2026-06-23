import { and, eq, gte, lte } from "drizzle-orm";
import { db } from "@/server/db";
import { projects, accountDailyMetrics, campaignDailyMetrics } from "@/server/db/schema";
import { priorPeriod, type DateRange } from "@/lib/dateRange";
import { classifyThreshold, type ThresholdTone } from "@/lib/thresholds";

export function getProject(projectId: string) {
  return db.select().from(projects).where(eq(projects.id, projectId)).get() ?? null;
}

export function getSwitcherProjects() {
  return db
    .select({ id: projects.id, name: projects.name, businessGroup: projects.businessGroup })
    .from(projects)
    .all();
}

function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

export interface AlertItem {
  tone: ThresholdTone | "accent";
  title: string;
  body: string;
}

export function getOverviewData(projectId: string, range: DateRange) {
  const project = getProject(projectId);
  if (!project) return null;
  const prior = priorPeriod(range);
  const { kpiConfig } = project;

  const currentRows = db
    .select()
    .from(accountDailyMetrics)
    .where(
      and(
        eq(accountDailyMetrics.projectId, projectId),
        gte(accountDailyMetrics.date, range.since),
        lte(accountDailyMetrics.date, range.until),
      ),
    )
    .all()
    .sort((a, b) => a.date.localeCompare(b.date));

  const priorRows = db
    .select()
    .from(accountDailyMetrics)
    .where(
      and(
        eq(accountDailyMetrics.projectId, projectId),
        gte(accountDailyMetrics.date, prior.since),
        lte(accountDailyMetrics.date, prior.until),
      ),
    )
    .all();

  function kpiSum(rows: typeof currentRows, label: string | undefined): number | null {
    if (!label) return null;
    const hasAny = rows.some((r) => r.resultsJson && label in r.resultsJson);
    if (!hasAny) return null;
    return sum(rows.map((r) => r.resultsJson?.[label] ?? 0));
  }

  const spend = sum(currentRows.map((r) => r.spend));
  const priorSpend = sum(priorRows.map((r) => r.spend));
  const reach = sum(currentRows.map((r) => r.reach));
  const priorReach = sum(priorRows.map((r) => r.reach));
  const pageEngagement = sum(currentRows.map((r) => r.pageEngagement));
  const priorPageEngagement = sum(priorRows.map((r) => r.pageEngagement));

  const primaryValue = kpiSum(currentRows, kpiConfig.primaryKpi);
  const priorPrimaryValue = kpiSum(priorRows, kpiConfig.primaryKpi);
  const volumeValue = kpiSum(currentRows, kpiConfig.volumeKpi);
  const priorVolumeValue = kpiSum(priorRows, kpiConfig.volumeKpi);
  const secondaryValue = kpiSum(currentRows, kpiConfig.secondaryKpi);
  const priorSecondaryValue = kpiSum(priorRows, kpiConfig.secondaryKpi);

  const costPerPrimary = primaryValue ? spend / primaryValue : null;

  const campaignRows = db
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

  const byCampaign = new Map<
    string,
    { campaignId: string; name: string; spend: number; reach: number; pageEngagement: number }
  >();
  for (const row of campaignRows) {
    const existing =
      byCampaign.get(row.campaignId) ??
      { campaignId: row.campaignId, name: row.campaignName, spend: 0, reach: 0, pageEngagement: 0 };
    existing.spend += row.spend;
    existing.reach += row.reach;
    existing.pageEngagement += row.pageEngagement;
    byCampaign.set(row.campaignId, existing);
  }
  const campaignBreakdown = Array.from(byCampaign.values()).sort((a, b) => b.spend - a.spend);

  const trendResultLabel = kpiConfig.volumeKpi || kpiConfig.primaryKpi;
  const trend = currentRows.map((r) => ({
    date: r.date,
    spend: r.spend,
    result: trendResultLabel ? r.resultsJson?.[trendResultLabel] ?? 0 : 0,
  }));

  const thresholdKeys = Object.keys(kpiConfig.thresholds);
  const primaryThresholdKey = thresholdKeys.find((k) => k.toLowerCase().includes("follow")) ?? thresholdKeys[0];
  const primaryTone = classifyThreshold(costPerPrimary, kpiConfig.thresholds[primaryThresholdKey ?? ""]);

  const alerts: AlertItem[] = [];
  if (primaryTone === "red") {
    alerts.push({
      tone: "red",
      title: `Cost per ${kpiConfig.primaryKpi} above threshold`,
      body: `Cost per ${kpiConfig.primaryKpi} is $${costPerPrimary?.toFixed(2)} this period, above the configured red threshold.`,
    });
  }
  const spendDeltaPct = priorSpend ? (spend - priorSpend) / priorSpend : null;
  const primaryDeltaPct = priorPrimaryValue ? ((primaryValue ?? 0) - priorPrimaryValue) / priorPrimaryValue : null;
  if (spendDeltaPct !== null && spendDeltaPct > 0.15 && (primaryDeltaPct === null || primaryDeltaPct < spendDeltaPct / 2)) {
    alerts.push({
      tone: "yellow",
      title: "Spend outpacing results",
      body: `Spend is up ${(spendDeltaPct * 100).toFixed(0)}% vs the prior period, but ${kpiConfig.primaryKpi} ${
        primaryDeltaPct === null ? "isn't available to compare" : `only moved ${(primaryDeltaPct * 100).toFixed(0)}%`
      }.`,
    });
  }

  const recommendations: { tone: AlertItem["tone"]; heading: string; body: string }[] = alerts.length
    ? alerts.map((a) => ({ tone: a.tone, heading: a.title, body: a.body }))
    : [
        {
          tone: "green",
          heading: "Within expected range",
          body: "No threshold breaches detected for this period against your configured benchmarks.",
        },
      ];

  return {
    project,
    kpiConfig,
    range,
    prior,
    spend,
    priorSpend,
    reach,
    priorReach,
    pageEngagement,
    priorPageEngagement,
    primaryValue,
    priorPrimaryValue,
    volumeValue,
    priorVolumeValue,
    secondaryValue,
    priorSecondaryValue,
    costPerPrimary,
    primaryTone,
    trend,
    campaignBreakdown,
    alerts,
    recommendations,
  };
}

export type OverviewData = NonNullable<ReturnType<typeof getOverviewData>>;
