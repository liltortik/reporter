import { Suspense } from "react";
import { getLatestBreakdown, type BreakdownRow } from "@/server/queries/breakdowns";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Panel } from "@/components/ui/Panel";
import { PageLoading } from "@/components/ui/PageLoading";
import { fmtUSD, fmtInt, fmtPercent } from "@/lib/format";

function columns(): DataTableColumn<BreakdownRow>[] {
  return [
    { key: "dimensionValue", label: "Value", render: (r) => r.dimensionValue },
    { key: "spend", label: "Spend", align: "right", render: (r) => fmtUSD(r.spend) },
    { key: "impressions", label: "Impressions", align: "right", render: (r) => fmtInt(r.impressions) },
    { key: "clicks", label: "Clicks", align: "right", render: (r) => fmtInt(r.clicks) },
    {
      key: "ctr",
      label: "CTR",
      align: "right",
      render: (r) => fmtPercent(r.impressions ? r.clicks / r.impressions : null),
    },
  ];
}

async function PlacementsContent({ projectId }: { projectId: string }) {
  const placement = getLatestBreakdown(projectId, "platform_position");
  const publisher = getLatestBreakdown(projectId, "publisher_platform");
  const device = getLatestBreakdown(projectId, "device_platform");

  return (
    <div className="space-y-5">
      <Panel title="Placement">
        <DataTable
          columns={columns()}
          rows={placement}
          baseHref={`/p/${projectId}/placements`}
          searchParams={{}}
          rowKey={(r) => r.dimensionValue}
          emptyMessage="No placement data synced yet."
        />
      </Panel>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Publisher Platform">
          <DataTable
            columns={columns()}
            rows={publisher}
            baseHref={`/p/${projectId}/placements`}
            searchParams={{}}
            rowKey={(r) => r.dimensionValue}
            emptyMessage="No publisher platform data synced yet."
          />
        </Panel>
        <Panel title="Device">
          <DataTable
            columns={columns()}
            rows={device}
            baseHref={`/p/${projectId}/placements`}
            searchParams={{}}
            rowKey={(r) => r.dimensionValue}
            emptyMessage="No device data synced yet."
          />
        </Panel>
      </div>
    </div>
  );
}

export default async function PlacementsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return (
    <Suspense fallback={<PageLoading />}>
      <PlacementsContent projectId={projectId} />
    </Suspense>
  );
}
