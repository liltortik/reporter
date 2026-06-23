import { Suspense } from "react";
import { flattenSearchParams, type RawSearchParams } from "@/lib/searchParams";
import { PageLoading } from "@/components/ui/PageLoading";
import { CreativesContent } from "@/components/sections/CreativesContent";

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
