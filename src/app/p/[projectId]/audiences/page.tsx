import { Suspense } from "react";
import { getLatestBreakdown, type BreakdownRow } from "@/server/queries/breakdowns";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Panel } from "@/components/ui/Panel";
import { PageLoading } from "@/components/ui/PageLoading";
import { fmtUSD, fmtInt } from "@/lib/format";

function breakdownColumns(): DataTableColumn<BreakdownRow>[] {
  return [
    { key: "dimensionValue", label: "Segment", render: (r) => r.dimensionValue },
    { key: "spend", label: "Spend", align: "right", render: (r) => fmtUSD(r.spend) },
    { key: "reach", label: "Reach", align: "right", render: (r) => fmtInt(r.reach) },
    { key: "clicks", label: "Clicks", align: "right", render: (r) => fmtInt(r.clicks) },
    { key: "resultValue", label: "Results", align: "right", render: (r) => (r.resultValue === null ? "—" : fmtInt(r.resultValue)) },
  ];
}

async function AudiencesContent({ projectId }: { projectId: string }) {
  const gender = getLatestBreakdown(projectId, "gender");
  const age = getLatestBreakdown(projectId, "age");
  const region = getLatestBreakdown(projectId, "region");

  return (
    <div className="space-y-5">
      <Panel title="Region">
        <DataTable
          columns={breakdownColumns()}
          rows={region}
          baseHref={`/p/${projectId}/audiences`}
          searchParams={{}}
          rowKey={(r) => r.dimensionValue}
          emptyMessage="No region data synced yet."
        />
      </Panel>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Age">
          <DataTable
            columns={breakdownColumns()}
            rows={age}
            baseHref={`/p/${projectId}/audiences`}
            searchParams={{}}
            rowKey={(r) => r.dimensionValue}
            emptyMessage="No age data synced yet."
          />
        </Panel>
        <Panel title="Gender">
          <DataTable
            columns={breakdownColumns()}
            rows={gender}
            baseHref={`/p/${projectId}/audiences`}
            searchParams={{}}
            rowKey={(r) => r.dimensionValue}
            emptyMessage="No gender data synced yet."
          />
        </Panel>
      </div>
    </div>
  );
}

export default async function AudiencesPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return (
    <Suspense fallback={<PageLoading />}>
      <AudiencesContent projectId={projectId} />
    </Suspense>
  );
}
