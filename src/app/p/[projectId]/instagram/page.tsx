import { Suspense } from "react";
import { resolveRangeFromParams } from "@/lib/dateRange";
import { flattenSearchParams, type RawSearchParams } from "@/lib/searchParams";
import { PageLoading } from "@/components/ui/PageLoading";
import { InstagramContent } from "@/components/sections/InstagramContent";

export default async function InstagramPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { projectId } = await params;
  const sp = flattenSearchParams(await searchParams);
  const range = resolveRangeFromParams(sp);

  return (
    <Suspense fallback={<PageLoading />}>
      <InstagramContent projectId={projectId} range={range} />
    </Suspense>
  );
}
