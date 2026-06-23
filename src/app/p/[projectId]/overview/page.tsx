import { Suspense } from "react";
import { notFound } from "next/navigation";
import { resolveRangeFromParams, type DateRange } from "@/lib/dateRange";
import { flattenSearchParams, type RawSearchParams } from "@/lib/searchParams";
import { getOverviewData } from "@/server/queries/overview";
import { KpiCard } from "@/components/ui/KpiCard";
import { Panel } from "@/components/ui/Panel";
import { PageLoading } from "@/components/ui/PageLoading";
import { AlertCallout } from "@/components/ui/AlertCallout";
import { RecommendationTile } from "@/components/ui/RecommendationTile";
import { TrendChart } from "@/components/charts/TrendChart";
import { CampaignBarChart } from "@/components/charts/CampaignBarChart";
import { fmtUSD, fmtInt, fmtDelta } from "@/lib/format";

async function OverviewContent({ projectId, range }: { projectId: string; range: DateRange }) {
  const data = getOverviewData(projectId, range);
  if (!data) notFound();

  const { kpiConfig } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Spend" value={fmtUSD(data.spend)} deltaLabel={fmtDelta(data.spend, data.priorSpend).label} />
        <KpiCard label="Reach" value={fmtInt(data.reach)} deltaLabel={fmtDelta(data.reach, data.priorReach).label} />
        <KpiCard
          label="Page Engagement"
          value={fmtInt(data.pageEngagement)}
          deltaLabel={fmtDelta(data.pageEngagement, data.priorPageEngagement).label}
        />
        <KpiCard
          label={kpiConfig.primaryKpi}
          value={data.primaryValue === null ? null : fmtInt(data.primaryValue)}
          deltaLabel={data.primaryValue !== null ? fmtDelta(data.primaryValue, data.priorPrimaryValue).label : undefined}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label={`Cost / ${kpiConfig.primaryKpi}`}
          value={data.costPerPrimary === null ? null : fmtUSD(data.costPerPrimary)}
          tone={data.primaryTone === "neutral" ? "muted" : data.primaryTone}
          deltaLabel={data.primaryTone !== "neutral" ? data.primaryTone.toUpperCase() : undefined}
        />
        <KpiCard
          label={kpiConfig.volumeKpi}
          value={data.volumeValue === null ? null : fmtInt(data.volumeValue)}
          deltaLabel={data.volumeValue !== null ? fmtDelta(data.volumeValue, data.priorVolumeValue).label : undefined}
        />
        {kpiConfig.secondaryKpi && (
          <KpiCard
            label={kpiConfig.secondaryKpi}
            value={data.secondaryValue === null ? null : fmtInt(data.secondaryValue)}
            deltaLabel={data.secondaryValue !== null ? fmtDelta(data.secondaryValue, data.priorSecondaryValue).label : undefined}
          />
        )}
      </div>

      {data.alerts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {data.alerts.map((a, i) => (
            <AlertCallout key={i} tone={a.tone === "neutral" ? "accent" : a.tone} title={a.title} body={a.body} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-4">
        <Panel title="Spend & Results Trend">
          <TrendChart data={data.trend} resultLabel={kpiConfig.volumeKpi ?? kpiConfig.primaryKpi} />
        </Panel>
        <Panel title="Campaign Breakdown">
          <CampaignBarChart data={data.campaignBreakdown} />
        </Panel>
      </div>

      <div>
        <div className="text-[12px] text-muted uppercase tracking-wide mb-2.5">Recommendations</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {data.recommendations.map((r, i) => (
            <RecommendationTile key={i} tone={r.tone === "neutral" ? "accent" : r.tone} heading={r.heading} body={r.body} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function OverviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { projectId } = await params;
  const sp = flattenSearchParams(await searchParams);
  const range = resolveRangeFromParams(sp);

  return (
    <Suspense fallback={<PageLoading />}>
      <OverviewContent projectId={projectId} range={range} />
    </Suspense>
  );
}
