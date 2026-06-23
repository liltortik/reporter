import { Suspense } from "react";
import { notFound } from "next/navigation";
import { resolveRangeFromParams, type DateRange } from "@/lib/dateRange";
import { flattenSearchParams, type RawSearchParams } from "@/lib/searchParams";
import { getProject } from "@/server/queries/overview";
import { PageLoading } from "@/components/ui/PageLoading";
import { OverviewContent } from "@/components/sections/OverviewContent";
import { CampaignsContent } from "@/components/sections/CampaignsContent";
import { AudiencesContent } from "@/components/sections/AudiencesContent";
import { CreativesContent } from "@/components/sections/CreativesContent";
import { PlacementsContent } from "@/components/sections/PlacementsContent";
import { ReportExporter } from "./ReportExporter";

const ALL_SECTIONS = ["overview", "campaigns", "audiences", "creatives", "placements"] as const;
type SectionKey = (typeof ALL_SECTIONS)[number];

const SECTION_TITLES: Record<SectionKey, string> = {
  overview: "Overview",
  campaigns: "Campaigns",
  audiences: "Audiences",
  creatives: "Creatives",
  placements: "Placements",
};

function parseSections(raw: string | undefined): SectionKey[] {
  if (!raw) return [...ALL_SECTIONS];
  const requested = new Set(raw.split(",").map((s) => s.trim()));
  const picked = ALL_SECTIONS.filter((k) => requested.has(k));
  return picked.length > 0 ? picked : [...ALL_SECTIONS];
}

function dateQuery(sp: Record<string, string | undefined>): string {
  const qs = new URLSearchParams();
  for (const key of ["preset", "since", "until"]) {
    const v = sp[key];
    if (v) qs.set(key, v);
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

function ReportSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section data-export-section className="mb-5">
      <h2 className="text-[18px] font-bold mb-3">{title}</h2>
      {children}
    </section>
  );
}

function renderSection(
  key: SectionKey,
  projectId: string,
  range: DateRange,
  sp: Record<string, string | undefined>,
) {
  switch (key) {
    case "overview":
      return <OverviewContent projectId={projectId} range={range} forExport />;
    case "campaigns":
      return <CampaignsContent projectId={projectId} sp={sp} />;
    case "audiences":
      return <AudiencesContent projectId={projectId} sp={sp} />;
    case "creatives":
      return <CreativesContent projectId={projectId} sp={sp} />;
    case "placements":
      return <PlacementsContent projectId={projectId} sp={sp} />;
  }
}

async function ExportReport({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { projectId } = await params;
  const sp = flattenSearchParams(await searchParams);
  const range = resolveRangeFromParams(sp);
  const project = getProject(projectId);
  if (!project) notFound();

  const sections = parseSections(sp.sections);
  const backHref = `/p/${projectId}/overview${dateQuery(sp)}`;
  const generatedOn = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  return (
    <ReportExporter projectName={project.name} since={range.since} until={range.until} backHref={backHref}>
      <section data-export-section className="mb-6 bg-panel border border-border rounded-xl p-6">
        <div className="text-[12px] text-muted uppercase tracking-wide mb-1.5">Meta Ads Performance Report</div>
        <h1 className="text-[26px] font-bold leading-tight">{project.name}</h1>
        <div className="text-[13px] text-muted mt-2">
          Date range: {range.since} &rarr; {range.until}
        </div>
        <div className="text-[12px] text-muted mt-0.5">Generated {generatedOn}</div>
      </section>
      {sections.map((key) => (
        <ReportSection key={key} title={SECTION_TITLES[key]}>
          {renderSection(key, projectId, range, sp)}
        </ReportSection>
      ))}
    </ReportExporter>
  );
}

export default function ExportPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ExportReport params={params} searchParams={searchParams} />
    </Suspense>
  );
}
