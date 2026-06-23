import { resolveRangeFromParams } from "@/lib/dateRange";
import { getCampaignSummaries, type CampaignSummary } from "@/server/queries/campaigns";
import { getCreativeSummaries, type CreativeSummary } from "@/server/queries/creatives";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { fmtUSD, fmtInt, fmtPercent } from "@/lib/format";

export async function CampaignsContent({
  projectId,
  sp,
}: {
  projectId: string;
  sp: Record<string, string | undefined>;
}) {
  const range = resolveRangeFromParams(sp);
  const summaries = getCampaignSummaries(projectId, range);
  const creatives = getCreativeSummaries(projectId, range);
  const adsByCampaign = new Map<string, CreativeSummary[]>();
  for (const ad of creatives) {
    if (!adsByCampaign.has(ad.campaignId)) adsByCampaign.set(ad.campaignId, []);
    adsByCampaign.get(ad.campaignId)!.push(ad);
  }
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
        renderExpanded={(r) => {
          const ads = adsByCampaign.get(r.campaignId) ?? [];
          if (ads.length === 0) {
            return <div className="text-[12px] text-muted">No ads synced for this campaign in range.</div>;
          }
          return (
            <div>
              <div className="text-[11px] text-muted uppercase tracking-wide mb-2">
                {ads.length} ad{ads.length === 1 ? "" : "s"}
              </div>
              <div className="space-y-1.5">
                {ads.map((ad) => (
                  <div key={ad.adId} className="flex items-center gap-2.5 text-[12px]">
                    {ad.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- external Meta CDN thumbnails, not worth a remotePatterns allowlist
                      <img src={ad.thumbnailUrl} alt="" className="w-7 h-7 rounded object-cover shrink-0" />
                    ) : (
                      <div className="w-7 h-7 rounded bg-panel2 shrink-0" />
                    )}
                    <span className="font-medium flex-1 min-w-0 truncate">{ad.adName}</span>
                    <span className="text-muted w-24 text-right">{fmtUSD(ad.spend)}</span>
                    <span className="text-muted w-20 text-right">CTR {fmtPercent(ad.ctr)}</span>
                    <span className="text-muted w-24 text-right">
                      {ad.resultValue === null ? "—" : `${fmtInt(ad.resultValue)} results`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        }}
      />
    </div>
  );
}
