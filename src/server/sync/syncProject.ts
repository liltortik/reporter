import { sql } from "drizzle-orm";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import {
  projects,
  accountDailyMetrics,
  campaignDailyMetrics,
  breakdownSnapshots,
  adMetrics,
  instagramDailyMetrics,
  syncLog,
  type KpiConfig,
} from "@/server/db/schema";
import { fetchAccountDaily, fetchCampaignDaily, fetchAdDaily, fetchBreakdown, BREAKDOWN_DIMENSIONS } from "@/server/meta/insights";
import { fetchCampaignMeta, fetchAdCreativeMeta } from "@/server/meta/metadata";
import { fetchInstagramAccount, fetchInstagramEngagement } from "@/server/meta/instagram";
import { parseMetaNumber, extractActionValue, resolveKpiActionValue, KPI_ACTION_CANDIDATES } from "@/server/meta/parse";
import type { RawInsightRow } from "@/server/meta/insights";

export type SyncTrigger = "manual" | "scheduled" | "boot" | "seed";

export interface SyncResult {
  ok: boolean;
  rowsWritten: number;
  error?: string;
}

function kpiResultsForRow(actions: RawInsightRow["actions"], kpiConfig: KpiConfig): Record<string, number> {
  const out: Record<string, number> = {};
  const labels = [kpiConfig.primaryKpi, kpiConfig.volumeKpi, kpiConfig.secondaryKpi].filter(
    (l): l is string => !!l,
  );
  for (const label of labels) {
    const resolved = resolveKpiActionValue(actions, label);
    if (resolved) out[label] = resolved.value;
  }
  return out;
}

function headlineResult(resultsJson: Record<string, number>, kpiConfig: KpiConfig): { value: number | null; type: string | null } {
  const label = kpiConfig.primaryKpi;
  if (label && label in resultsJson) return { value: resultsJson[label], type: label };
  return { value: null, type: null };
}

export async function syncProject(projectId: string, opts: { since: string; until: string; trigger: SyncTrigger }): Promise<SyncResult> {
  const project = db.select().from(projects).where(eq(projects.id, projectId)).get();
  if (!project) {
    return { ok: false, rowsWritten: 0, error: `Project ${projectId} not found` };
  }

  const accessToken = project.accessTokenOverride ?? process.env.META_ACCESS_TOKEN;
  const startedAt = new Date();
  const logRow = db
    .insert(syncLog)
    .values({
      projectId,
      startedAt,
      status: "running",
      trigger: opts.trigger,
      rangeSince: opts.since,
      rangeUntil: opts.until,
    })
    .returning({ id: syncLog.id })
    .get();

  if (!accessToken) {
    const error = "No Meta access token configured (set META_ACCESS_TOKEN or a per-project override).";
    db.update(syncLog)
      .set({ status: "error", finishedAt: new Date(), errorMessage: error, rowsWritten: 0 })
      .where(eq(syncLog.id, logRow.id))
      .run();
    return { ok: false, rowsWritten: 0, error };
  }

  try {
    let rowsWritten = 0;
    const { adAccountId, kpiConfig } = project;
    const { since, until } = opts;

    const campaignMetaList = await fetchCampaignMeta(adAccountId, accessToken);
    const campaignMetaMap = new Map(campaignMetaList.map((c) => [c.id, c]));

    // Account-level daily
    const accountRows = await fetchAccountDaily(adAccountId, accessToken, since, until);
    for (const row of accountRows) {
      const resultsJson = kpiResultsForRow(row.actions, kpiConfig);
      const headline = headlineResult(resultsJson, kpiConfig);
      const pageEng = extractActionValue(row.actions, ["page_engagement"]);
      const videoViews = extractActionValue(row.actions, ["video_view"]);
      db.insert(accountDailyMetrics)
        .values({
          projectId,
          date: row.date_start,
          spend: parseMetaNumber(row.spend),
          impressions: parseMetaNumber(row.impressions),
          reach: parseMetaNumber(row.reach),
          clicks: parseMetaNumber(row.clicks),
          pageEngagement: pageEng?.value ?? 0,
          videoViews: videoViews?.value ?? 0,
          resultValue: headline.value,
          resultType: headline.type,
          resultsJson,
        })
        .onConflictDoUpdate({
          target: [accountDailyMetrics.projectId, accountDailyMetrics.date],
          set: {
            spend: sql`excluded.spend`,
            impressions: sql`excluded.impressions`,
            reach: sql`excluded.reach`,
            clicks: sql`excluded.clicks`,
            pageEngagement: sql`excluded.page_engagement`,
            videoViews: sql`excluded.video_views`,
            resultValue: sql`excluded.result_value`,
            resultType: sql`excluded.result_type`,
            resultsJson: sql`excluded.results_json`,
          },
        })
        .run();
      rowsWritten++;
    }

    // Campaign-level daily
    const campaignRows = await fetchCampaignDaily(adAccountId, accessToken, since, until);
    for (const row of campaignRows) {
      if (!row.campaign_id || !row.campaign_name) continue;
      const override = kpiConfig.campaignOverrides[row.campaign_name];
      const resultsJson = kpiResultsForRow(row.actions, kpiConfig);
      if (override) {
        for (const kpi of override.kpis) {
          const resolved = resolveKpiActionValue(row.actions, kpi.metricKey);
          if (resolved) resultsJson[kpi.metricKey] = resolved.value;
        }
      }
      const headline = headlineResult(resultsJson, kpiConfig);
      const pageEng = extractActionValue(row.actions, ["page_engagement"]);
      const videoViews = extractActionValue(row.actions, ["video_view"]);
      const meta = campaignMetaMap.get(row.campaign_id);
      db.insert(campaignDailyMetrics)
        .values({
          projectId,
          campaignId: row.campaign_id,
          campaignName: row.campaign_name,
          objective: meta?.objective,
          status: meta?.status,
          date: row.date_start,
          spend: parseMetaNumber(row.spend),
          impressions: parseMetaNumber(row.impressions),
          reach: parseMetaNumber(row.reach),
          clicks: parseMetaNumber(row.clicks),
          pageEngagement: pageEng?.value ?? 0,
          videoViews: videoViews?.value ?? 0,
          resultValue: headline.value,
          resultType: headline.type,
          resultsJson,
        })
        .onConflictDoUpdate({
          target: [campaignDailyMetrics.projectId, campaignDailyMetrics.campaignId, campaignDailyMetrics.date],
          set: {
            campaignName: sql`excluded.campaign_name`,
            objective: sql`excluded.objective`,
            status: sql`excluded.status`,
            spend: sql`excluded.spend`,
            impressions: sql`excluded.impressions`,
            reach: sql`excluded.reach`,
            clicks: sql`excluded.clicks`,
            pageEngagement: sql`excluded.page_engagement`,
            videoViews: sql`excluded.video_views`,
            resultValue: sql`excluded.result_value`,
            resultType: sql`excluded.result_type`,
            resultsJson: sql`excluded.results_json`,
          },
        })
        .run();
      rowsWritten++;
    }

    // Ad-level daily (Creatives tab)
    const adCreativeMetaList = await fetchAdCreativeMeta(adAccountId, accessToken);
    const adCreativeMap = new Map(adCreativeMetaList.map((a) => [a.id, a]));
    const adRows = await fetchAdDaily(adAccountId, accessToken, since, until);
    for (const row of adRows) {
      if (!row.ad_id || !row.ad_name || !row.campaign_id) continue;
      const headlineCandidate = resolveKpiActionValue(row.actions, kpiConfig.primaryKpi);
      const videoViews = extractActionValue(row.actions, ["video_view"]);
      const creative = adCreativeMap.get(row.ad_id);
      db.insert(adMetrics)
        .values({
          projectId,
          adId: row.ad_id,
          adName: row.ad_name,
          campaignId: row.campaign_id,
          thumbnailUrl: creative?.creative?.thumbnail_url ?? creative?.creative?.image_url,
          date: row.date_start,
          spend: parseMetaNumber(row.spend),
          impressions: parseMetaNumber(row.impressions),
          clicks: parseMetaNumber(row.clicks),
          videoViews: videoViews?.value ?? 0,
          resultValue: headlineCandidate?.value ?? null,
          resultType: headlineCandidate?.type ?? null,
        })
        .onConflictDoUpdate({
          target: [adMetrics.projectId, adMetrics.adId, adMetrics.date],
          set: {
            adName: sql`excluded.ad_name`,
            thumbnailUrl: sql`excluded.thumbnail_url`,
            spend: sql`excluded.spend`,
            impressions: sql`excluded.impressions`,
            clicks: sql`excluded.clicks`,
            videoViews: sql`excluded.video_views`,
            resultValue: sql`excluded.result_value`,
            resultType: sql`excluded.result_type`,
          },
        })
        .run();
      rowsWritten++;
    }

    // Breakdown snapshots (Audiences/Placements tabs) — one dimension per call
    const fetchedAt = new Date();
    const breakdownWarnings: string[] = [];
    for (const dimension of BREAKDOWN_DIMENSIONS) {
      try {
        const rows = await fetchBreakdown(adAccountId, accessToken, dimension, since, until);
        for (const row of rows) {
          const dimensionValue = String(row[dimension] ?? "unknown");
          const headlineCandidate = resolveKpiActionValue(row.actions, kpiConfig.volumeKpi ?? kpiConfig.primaryKpi);
          db.insert(breakdownSnapshots)
            .values({
              projectId,
              dimension,
              dimensionValue,
              rangeSince: since,
              rangeUntil: until,
              spend: parseMetaNumber(row.spend),
              impressions: parseMetaNumber(row.impressions),
              reach: parseMetaNumber(row.reach),
              clicks: parseMetaNumber(row.clicks),
              resultValue: headlineCandidate?.value ?? null,
              resultType: headlineCandidate?.type ?? null,
              fetchedAt,
            })
            .onConflictDoUpdate({
              target: [
                breakdownSnapshots.projectId,
                breakdownSnapshots.dimension,
                breakdownSnapshots.dimensionValue,
                breakdownSnapshots.rangeSince,
                breakdownSnapshots.rangeUntil,
              ],
              set: {
                spend: sql`excluded.spend`,
                impressions: sql`excluded.impressions`,
                reach: sql`excluded.reach`,
                clicks: sql`excluded.clicks`,
                resultValue: sql`excluded.result_value`,
                resultType: sql`excluded.result_type`,
                fetchedAt: sql`excluded.fetched_at`,
              },
            })
            .run();
          rowsWritten++;
        }
      } catch (err) {
        // A single breakdown dimension failing must not abort the whole sync — account,
        // campaign and ad data plus the other dimensions are already written. Note and move on.
        breakdownWarnings.push(`${dimension}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    const igWarnings: string[] = [];
    if (project.instagramUserId) {
      try {
        const snapshot = await fetchInstagramAccount(project.instagramUserId, accessToken);
        const engagement = await fetchInstagramEngagement(project.instagramUserId, accessToken, since, until);
        db.insert(instagramDailyMetrics)
          .values({
            projectId,
            date: until,
            followersCount: snapshot.followersCount,
            mediaCount: snapshot.mediaCount,
            reach: engagement.reach,
            totalInteractions: engagement.totalInteractions,
            accountsEngaged: engagement.accountsEngaged,
          })
          .onConflictDoUpdate({
            target: [instagramDailyMetrics.projectId, instagramDailyMetrics.date],
            set: {
              followersCount: sql`excluded.followers_count`,
              mediaCount: sql`excluded.media_count`,
              reach: sql`excluded.reach`,
              totalInteractions: sql`excluded.total_interactions`,
              accountsEngaged: sql`excluded.accounts_engaged`,
            },
          })
          .run();
        rowsWritten++;
      } catch (err) {
        // Isolated like the breakdown loop above: a failed IG fetch (bad id, missing scope,
        // <100 followers) must not discard the ads data already written this run.
        igWarnings.push(`instagram: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    const warnings = [...breakdownWarnings, ...igWarnings];
    db.update(syncLog)
      .set({
        status: "success",
        finishedAt: new Date(),
        rowsWritten,
        errorMessage: warnings.length
          ? `Completed with warnings — ${warnings.join("; ")}`.slice(0, 2000)
          : null,
      })
      .where(eq(syncLog.id, logRow.id))
      .run();
    return { ok: true, rowsWritten };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    db.update(syncLog)
      .set({ status: "error", finishedAt: new Date(), errorMessage: message.slice(0, 2000) })
      .where(eq(syncLog.id, logRow.id))
      .run();
    return { ok: false, rowsWritten: 0, error: message };
  }
}

// Re-exported so callers (e.g. the manual sync route) can offer a sensible default
// KPI action-type reference without importing from server/meta directly.
export { KPI_ACTION_CANDIDATES };
