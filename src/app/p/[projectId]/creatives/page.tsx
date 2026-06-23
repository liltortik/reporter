import { Suspense } from "react";
import { resolveRangeFromParams } from "@/lib/dateRange";
import { flattenSearchParams, type RawSearchParams } from "@/lib/searchParams";
import { getCreativeSummaries, type CreativeSummary } from "@/server/queries/creatives";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { PageLoading } from "@/components/ui/PageLoading";
import { fmtUSD, fmtInt, fmtPercent } from "@/lib/format";

async function CreativesContent({
  projectId,
  sp,
}: {
  projectId: string;
  sp: Record<string, string | undefined>;
}) {
  const range = resolveRangeFromParams(sp);
  const summaries = getCreativeSummaries(projectId, range);
  const sortKey = sp.sort ?? "spend";
  const sortDir = sp.dir === "asc" ? "asc" : "desc";
  const sorted = [...summaries].sort((a, b) => {
    const av = Number((a as unknown as Record<string, unknown>)[sortKey] ?? 0);
    const bv = Number((b as unknown as Record<string, unknown>)[sortKey] ?? 0);
    return sortDir === "desc" ? bv - av : av - bv;
  });

  const columns: DataTableColumn<CreativeSummary>[] = [
    {
      key: "adName",
      label: "Ad",
      render: (r) => (
        <div className="flex items-center gap-2">
          {r.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- external Meta CDN thumbnails, not worth a remotePatterns allowlist
            <img src={r.thumbnailUrl} alt="" className="w-8 h-8 rounded object-cover shrink-0" />
          ) : (
            <div className="w-8 h-8 rounded bg-panel2 shrink-0" />
          )}
          <span className="font-medium">{r.adName}</span>
        </div>
      ),
    },
    { key: "spend", label: "Spend", sortable: true, align: "right", render: (r) => fmtUSD(r.spend) },
    { key: "impressions", label: "Impressions", sortable: true, align: "right", render: (r) => fmtInt(r.impressions) },
    { key: "ctr", label: "CTR", align: "right", render: (r) => fmtPercent(r.ctr) },
    { key: "resultValue", label: "Results", align: "right", render: (r) => (r.resultValue === null ? "—" : fmtInt(r.resultValue)) },
    {
      key: "costPerResult",
      label: "Cost/Result",
      align: "right",
      render: (r) => (r.costPerResult === null ? "—" : fmtUSD(r.costPerResult)),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={sorted}
      baseHref={`/p/${projectId}/creatives`}
      searchParams={sp}
      sortKey={sortKey}
      sortDir={sortDir}
      rowKey={(r) => r.adId}
      emptyMessage="No creative data synced for this range yet."
    />
  );
}

export default async function CreativesPage({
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
      <CreativesContent projectId={projectId} sp={sp} />
    </Suspense>
  );
}
