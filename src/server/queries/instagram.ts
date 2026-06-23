import { and, eq, gte, lte } from "drizzle-orm";
import { db } from "@/server/db";
import { instagramDailyMetrics } from "@/server/db/schema";
import { getProject } from "@/server/queries/overview";
import type { DateRange } from "@/lib/dateRange";

export function getInstagramData(projectId: string, range: DateRange) {
  const project = getProject(projectId);
  if (!project) return null;

  if (!project.instagramUserId) {
    return {
      project,
      configured: false as const,
      range,
      hasData: false,
      current: null,
      followerGrowth: null,
      trend: [] as { date: string; followers: number }[],
    };
  }

  const rows = db
    .select()
    .from(instagramDailyMetrics)
    .where(
      and(
        eq(instagramDailyMetrics.projectId, projectId),
        gte(instagramDailyMetrics.date, range.since),
        lte(instagramDailyMetrics.date, range.until),
      ),
    )
    .all()
    .sort((a, b) => a.date.localeCompare(b.date));

  const trend = rows.flatMap((r) =>
    r.followersCount !== null ? [{ date: r.date, followers: r.followersCount }] : [],
  );

  const latest = rows.length ? rows[rows.length - 1] : null;
  const firstFollowers = trend.length ? trend[0].followers : null;
  const lastFollowers = trend.length ? trend[trend.length - 1].followers : null;
  const growthAbs =
    trend.length >= 2 && firstFollowers !== null && lastFollowers !== null
      ? lastFollowers - firstFollowers
      : null;
  const growthPct = growthAbs !== null && firstFollowers ? growthAbs / firstFollowers : null;

  return {
    project,
    configured: true as const,
    range,
    hasData: rows.length > 0,
    current: latest
      ? {
          followersCount: latest.followersCount,
          mediaCount: latest.mediaCount,
          reach: latest.reach,
          totalInteractions: latest.totalInteractions,
          accountsEngaged: latest.accountsEngaged,
        }
      : null,
    followerGrowth: growthAbs !== null ? { abs: growthAbs, pct: growthPct } : null,
    trend,
  };
}

export type InstagramData = NonNullable<ReturnType<typeof getInstagramData>>;
