import { Suspense } from "react";
import { resolveRangeFromParams } from "@/lib/dateRange";
import { flattenSearchParams, type RawSearchParams } from "@/lib/searchParams";
import { getCampaignSummaries, type CampaignSummary } from "@/server/queries/campaigns";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { PageLoading } from "@/components/ui/PageLoading";
import { Badge } from "@/components/ui/Badge";
import { fmtUSD, fmtInt } from "@/lib/format";

async function CampaignsContent({
  projectId,
  sp,
}: {
  projectId: string;
  sp: Record<string, string | undefined>;
}) {
  const range = resolveRangeFromParams(sp);
  const summaries = getCampaignSummaries(projectId, range);
  const sortKey = sp.sort ?? "spend";
  const sortDir = sp.dir === "asc" ? "asc" : "desc";
  const sorted = [...summaries].sort((a, b) => {
    const av = Number((a as unknown as Record<string, unknown>)[sortKey] ?? 0);
    const bv = Number((b as unknown as Record<string, unknown>)[sortKey] ?? 0);
    return sortDir === "desc" ? bv - av : av - bv;
  });

  const columns: DataTableColumn<CampaignSummary>[] = [
    { key: "name", label: "Campaign", render: (r) => <span className="font-semibold">{r.name}</span> },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={r.status === "ACTIVE" ? "accent" : "muted"}>{r.status ?? "—"}</Badge>,
    },
    { key: "spend", label: "Spend", sortable: true, align: "right", render: (r) => fmtUSD(r.spend) },
    { key: "reach", label: "Reach", sortable: true, align: "right", render: (r) => fmtInt(r.reach) },
    {
      key: "kpi",
      label: "Result(s)",
      align: "right",
      render: (r) => (
        <div className="space-y-0.5">
          {r.kpis.map((k) => (
            <div key={k.label}>
              <span className="text-muted">{k.label}: </span>
              <span>{k.value === null ? "—" : fmtInt(k.value)}</span>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="text-[12px] text-muted uppercase tracking-wide mb-3">
        {summaries.length} campaign{summaries.length === 1 ? "" : "s"} in range
      </div>
      <DataTable
        columns={columns}
        rows={sorted}
        baseHref={`/p/${projectId}/campaigns`}
        searchParams={sp}
        sortKey={sortKey}
        sortDir={sortDir}
        rowKey={(r) => r.campaignId}
        emptyMessage="No campaign data synced for this range yet."
      />
    </div>
  );
}

export default async function CampaignsPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { projectId } = await params;
  const sp = flattenSearchParams(await searchParams);

  return (
    <Suspense fallback={<PageLoading />}>
      <CampaignsContent projectId={projectId} sp={sp} />
    </Suspense>
  );
}
