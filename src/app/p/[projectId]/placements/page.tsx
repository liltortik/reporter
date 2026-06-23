import { Suspense } from "react";
import { flattenSearchParams, type RawSearchParams } from "@/lib/searchParams";
import { PageLoading } from "@/components/ui/PageLoading";
import { PlacementsContent } from "@/components/sections/PlacementsContent";

export default async function PlacementsPage({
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
      <PlacementsContent projectId={projectId} sp={sp} />
    </Suspense>
  );
}
