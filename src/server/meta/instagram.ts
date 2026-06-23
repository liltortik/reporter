import { buildGraphUrl, requestObject, INSTAGRAM_GRAPH_VERSION } from "./client";

export interface InstagramAccountSnapshot {
  followersCount: number | null;
  mediaCount: number | null;
}

interface IgAccountResponse {
  followers_count?: number;
  media_count?: number;
}

export async function fetchInstagramAccount(
  igUserId: string,
  accessToken: string,
): Promise<InstagramAccountSnapshot> {
  const url = buildGraphUrl(
    igUserId,
    accessToken,
    { fields: "followers_count,media_count" },
    INSTAGRAM_GRAPH_VERSION,
  );
  const body = await requestObject<IgAccountResponse>(url);
  return {
    followersCount: typeof body.followers_count === "number" ? body.followers_count : null,
    mediaCount: typeof body.media_count === "number" ? body.media_count : null,
  };
}

export interface InstagramEngagement {
  reach: number;
  totalInteractions: number;
  accountsEngaged: number;
}

interface IgInsightsResponse {
  data?: Array<{
    name: string;
    total_value?: { value?: number };
    values?: Array<{ value?: number }>;
  }>;
}

const ENGAGEMENT_METRICS = ["reach", "total_interactions", "accounts_engaged"] as const;

// Instagram insights take Unix-second timestamps, unlike Ads Insights' YYYY-MM-DD time_range.
function toUnixSeconds(isoDate: string): number {
  return Math.floor(new Date(`${isoDate}T00:00:00Z`).getTime() / 1000);
}

export async function fetchInstagramEngagement(
  igUserId: string,
  accessToken: string,
  since: string,
  until: string,
): Promise<InstagramEngagement> {
  const url = buildGraphUrl(
    `${igUserId}/insights`,
    accessToken,
    {
      metric: ENGAGEMENT_METRICS.join(","),
      period: "day",
      metric_type: "total_value",
      since: toUnixSeconds(since),
      until: toUnixSeconds(until),
    },
    INSTAGRAM_GRAPH_VERSION,
  );
  const body = await requestObject<IgInsightsResponse>(url);
  const byName = new Map<string, number>();
  for (const row of body.data ?? []) {
    const fromSeries = row.values?.reduce((acc, v) => acc + (v.value ?? 0), 0);
    byName.set(row.name, row.total_value?.value ?? fromSeries ?? 0);
  }
  return {
    reach: byName.get("reach") ?? 0,
    totalInteractions: byName.get("total_interactions") ?? 0,
    accountsEngaged: byName.get("accounts_engaged") ?? 0,
  };
}
