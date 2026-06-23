import { notFound } from "next/navigation";
import { type DateRange } from "@/lib/dateRange";
import { getInstagramData } from "@/server/queries/instagram";
import { KpiCard } from "@/components/ui/KpiCard";
import { Panel } from "@/components/ui/Panel";
import { FollowerTrendChart } from "@/components/charts/FollowerTrendChart";
import { fmtInt, fmtPercent } from "@/lib/format";

export async function InstagramContent({
  projectId,
  range,
  forExport = false,
}: {
  projectId: string;
  range: DateRange;
  forExport?: boolean;
}) {
  const data = getInstagramData(projectId, range);
  if (!data) notFound();

  if (!data.configured) {
    return (
      <Panel>
        <div className="text-muted text-sm py-12 text-center">
          Add an Instagram Account ID to this project in{" "}
          <a className="text-accent hover:underline" href="/settings">
            Settings
          </a>{" "}
          to enable follower and engagement tracking.
        </div>
      </Panel>
    );
  }

  if (!data.hasData || !data.current) {
    return (
      <Panel>
        <div className="text-muted text-sm py-12 text-center">
          No Instagram data synced for this range yet. Metrics are captured per sync and keyed to the
          sync day — hit “Sync now”, or widen the date range to include a synced day.
        </div>
      </Panel>
    );
  }

  const { current, followerGrowth } = data;
  const growthTone = followerGrowth
    ? followerGrowth.abs > 0
      ? "green"
      : followerGrowth.abs < 0
        ? "red"
        : "muted"
    : "muted";
  const growthValue = followerGrowth
    ? `${followerGrowth.abs >= 0 ? "+" : ""}${fmtInt(followerGrowth.abs)}`
    : null;
  const growthDelta =
    followerGrowth && followerGrowth.pct !== null
      ? `${followerGrowth.pct >= 0 ? "+" : ""}${fmtPercent(followerGrowth.pct)} this range`
      : undefined;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Followers" value={fmtInt(current.followersCount)} />
        <KpiCard
          label="Follower Growth"
          value={growthValue}
          deltaLabel={growthDelta}
          tone={growthTone}
          unavailableNote="Need ≥2 synced days"
        />
        <KpiCard label="Reach" value={fmtInt(current.reach)} />
        <KpiCard label="Total Interactions" value={fmtInt(current.totalInteractions)} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Posts" value={fmtInt(current.mediaCount)} />
        <KpiCard label="Accounts Engaged" value={fmtInt(current.accountsEngaged)} />
      </div>

      <Panel title="Follower Trend">
        <FollowerTrendChart data={data.trend} animated={!forExport} />
      </Panel>
    </div>
  );
}
