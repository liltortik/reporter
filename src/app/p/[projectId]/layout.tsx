import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { PageLoading } from "@/components/ui/PageLoading";
import { getProject, getSwitcherProjects } from "@/server/queries/overview";
import { getLastSyncLog } from "@/server/queries/syncStatus";

async function ProjectShell({
  params,
  children,
}: {
  params: Promise<{ projectId: string }>;
  children: React.ReactNode;
}) {
  const { projectId } = await params;
  const project = getProject(projectId);
  if (!project) notFound();
  const switcherProjects = getSwitcherProjects();
  const lastSync = getLastSyncLog(projectId);

  return (
    <AppShell projects={switcherProjects} currentProjectId={projectId} lastSync={lastSync}>
      {children}
    </AppShell>
  );
}

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ProjectShell params={params}>{children}</ProjectShell>
    </Suspense>
  );
}
