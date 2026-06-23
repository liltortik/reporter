import { getLatestBreakdown, type BreakdownRow } from "@/server/queries/breakdowns";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Panel } from "@/components/ui/Panel";
import { fmtUSD, fmtInt, fmtPercent } from "@/lib/format";

function placementColumns(): DataTableColumn<BreakdownRow>[] {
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

export async function PlacementsContent({
  projectId,
  sp,
}: {
  projectId: string;
  sp: Record<string, string | undefined>;
}) {
  const placement = getLatestBreakdown(projectId, "platform_position");
  const publisher = getLatestBreakdown(projectId, "publisher_platform");
  const device = getLatestBreakdown(projectId, "device_platform");

  return (
    <div className="space-y-5">
      <Panel title="Placement">
        <DataTable
          columns={placementColumns()}
          rows={placement}
          baseHref={`/p/${projectId}/placements`}
          searchParams={sp}
          pageParam="placementPage"
          rowKey={(r) => r.dimensionValue}
          emptyMessage="No placement data synced yet."
        />
      </Panel>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Publisher Platform">
          <DataTable
            columns={placementColumns()}
            rows={publisher}
            baseHref={`/p/${projectId}/placements`}
            searchParams={sp}
            pageParam="publisherPage"
            rowKey={(r) => r.dimensionValue}
            emptyMessage="No publisher platform data synced yet."
          />
        </Panel>
        <Panel title="Device">
          <DataTable
            columns={placementColumns()}
            rows={device}
            baseHref={`/p/${projectId}/placements`}
            searchParams={sp}
            pageParam="devicePage"
            rowKey={(r) => r.dimensionValue}
            emptyMessage="No device data synced yet."
          />
        </Panel>
      </div>
    </div>
  );
}
