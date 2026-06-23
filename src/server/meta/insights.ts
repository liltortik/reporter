import { buildGraphUrl, fetchAllPages, normalizeAccountId, MetaApiError } from "./client";
import type { MetaAction } from "./parse";

export type InsightsLevel = "account" | "campaign" | "adset" | "ad";

export interface RawInsightRow {
  date_start: string;
  date_stop: string;
  spend?: string;
  impressions?: string;
  reach?: string;
  clicks?: string;
  actions?: MetaAction[];
  campaign_id?: string;
  campaign_name?: string;
  ad_id?: string;
  ad_name?: string;
  [breakdownKey: string]: unknown;
}

interface FetchInsightsOptions {
  level: InsightsLevel;
  since: string;
  until: string;
  fields: string[];
  timeIncrement?: number | "monthly" | "all_days";
  breakdowns?: string[];
}

export async function fetchInsights(
  adAccountId: string,
  accessToken: string,
  opts: FetchInsightsOptions,
): Promise<RawInsightRow[]> {
  const nodePath = `${normalizeAccountId(adAccountId)}/insights`;
  const url = buildGraphUrl(nodePath, accessToken, {
    level: opts.level,
    time_range: JSON.stringify({ since: opts.since, until: opts.until }),
    time_increment: opts.timeIncrement ?? 1,
    fields: opts.fields.join(","),
    breakdowns: opts.breakdowns?.join(","),
    limit: 500,
  });
  return fetchAllPages<RawInsightRow>(url);
}

const BASE_FIELDS = ["spend", "impressions", "reach", "clicks", "actions"];
const BREAKDOWN_FIELDS_NO_ACTIONS = ["spend", "impressions", "reach", "clicks"];

export function fetchAccountDaily(adAccountId: string, accessToken: string, since: string, until: string) {
  return fetchInsights(adAccountId, accessToken, { level: "account", since, until, fields: BASE_FIELDS });
}

export function fetchCampaignDaily(adAccountId: string, accessToken: string, since: string, until: string) {
  return fetchInsights(adAccountId, accessToken, {
    level: "campaign",
    since,
    until,
    fields: [...BASE_FIELDS, "campaign_id", "campaign_name"],
  });
}

// Ad-level daily insights over long ranges (e.g. a 2-year dashboard window) exceed Meta's
// per-request data cap and return error code 1 ("Please reduce the amount of data..."),
// unlike account/campaign levels which stay under it. Splitting into <=90-day windows keeps
// each request small; the sync upserts ad rows by (projectId, adId, date), so adjacent
// windows never double-count.
const AD_DAILY_CHUNK_DAYS = 90;

function dateWindows(since: string, until: string, chunkDays: number): Array<{ since: string; until: string }> {
  const windows: Array<{ since: string; until: string }> = [];
  const end = new Date(`${until}T00:00:00Z`);
  let cursor = new Date(`${since}T00:00:00Z`);
  while (cursor <= end) {
    const windowEnd = new Date(cursor);
    windowEnd.setUTCDate(windowEnd.getUTCDate() + chunkDays - 1);
    const clampedEnd = windowEnd < end ? windowEnd : end;
    windows.push({ since: cursor.toISOString().slice(0, 10), until: clampedEnd.toISOString().slice(0, 10) });
    cursor = new Date(clampedEnd);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return windows;
}

export async function fetchAdDaily(adAccountId: string, accessToken: string, since: string, until: string) {
  const fields = [...BASE_FIELDS, "ad_id", "ad_name", "campaign_id"];
  const rows: RawInsightRow[] = [];
  for (const window of dateWindows(since, until, AD_DAILY_CHUNK_DAYS)) {
    const chunk = await fetchInsights(adAccountId, accessToken, { level: "ad", ...window, fields });
    rows.push(...chunk);
  }
  return rows;
}

// One dimension per call by design — Meta's breakdown combinations get unreliable
// past a single dimension for our purposes, and this matches the tiered approach
// already validated for these accounts via the Ads MCP connector.
export const BREAKDOWN_DIMENSIONS = [
  "gender",
  "age",
  "region",
  "publisher_platform",
  "platform_position",
  "device_platform",
] as const;
export type BreakdownDimension = (typeof BREAKDOWN_DIMENSIONS)[number];

export async function fetchBreakdown(
  adAccountId: string,
  accessToken: string,
  dimension: BreakdownDimension,
  since: string,
  until: string,
) {
  const base = {
    level: "account" as const,
    since,
    until,
    timeIncrement: "all_days" as const,
    breakdowns: [dimension],
  };
  try {
    return await fetchInsights(adAccountId, accessToken, { ...base, fields: BASE_FIELDS });
  } catch (err) {
    // Requesting `actions` implicitly adds an `action_type` action-breakdown, which Meta
    // rejects (error #100) when combined with most delivery/demographic breakdowns. Retry
    // the dimension without `actions`: spend/impressions/reach/clicks still return; only the
    // per-segment KPI (resultValue) is unavailable, which Meta cannot provide here anyway.
    if (err instanceof MetaApiError && err.code === 100 && /breakdown/i.test(err.message)) {
      return fetchInsights(adAccountId, accessToken, { ...base, fields: BREAKDOWN_FIELDS_NO_ACTIONS });
    }
    throw err;
  }
}
