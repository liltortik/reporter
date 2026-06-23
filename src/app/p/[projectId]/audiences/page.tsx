import { Suspense } from "react";
import { flattenSearchParams, type RawSearchParams } from "@/lib/searchParams";
import { PageLoading } from "@/components/ui/PageLoading";
import { AudiencesContent } from "@/components/sections/AudiencesContent";

export default async function AudiencesPage({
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
      <AudiencesContent projectId={projectId} sp={sp} />
    </Suspense>
  );
}
