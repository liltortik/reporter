import { Suspense } from "react";
import { flattenSearchParams, type RawSearchParams } from "@/lib/searchParams";
import { PageLoading } from "@/components/ui/PageLoading";
import { CampaignsContent } from "@/components/sections/CampaignsContent";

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
