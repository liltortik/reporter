import { buildGraphUrl, fetchAllPages, normalizeAccountId } from "./client";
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

export function fetchAdDaily(adAccountId: string, accessToken: string, since: string, until: string) {
  return fetchInsights(adAccountId, accessToken, {
    level: "ad",
    since,
    until,
    fields: [...BASE_FIELDS, "ad_id", "ad_name", "campaign_id"],
  });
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

export function fetchBreakdown(
  adAccountId: string,
  accessToken: string,
  dimension: BreakdownDimension,
  since: string,
  until: string,
) {
  return fetchInsights(adAccountId, accessToken, {
    level: "account",
    since,
    until,
    timeIncrement: "all_days",
    fields: BASE_FIELDS,
    breakdowns: [dimension],
  });
}
