import { Suspense } from "react";
import { ProjectSwitcher, type SwitcherProject } from "./ProjectSwitcher";
import { DateRangePicker } from "./DateRangePicker";
import { TabNav } from "./TabNav";
import { SyncButton, type LastSyncInfo } from "./SyncButton";
import { ExportButton } from "./ExportButton";

export function AppShell({
  projects,
  currentProjectId,
  lastSync,
  children,
}: {
  projects: SwitcherProject[];
  currentProjectId: string;
  lastSync: LastSyncInfo | null;
  children: React.ReactNode;
}) {
  return (
    <div className="px-8 py-7 max-w-[1400px] mx-auto w-full">
      <header className="flex justify-between items-start gap-4 flex-wrap mb-5 pb-4 border-b border-border">
        <div className="flex items-center gap-3 flex-wrap">
          <ProjectSwitcher projects={projects} currentProjectId={currentProjectId} />
          <SyncButton projectId={currentProjectId} lastSync={lastSync} />
          <ExportButton projectId={currentProjectId} />
        </div>
        <Suspense fallback={<div className="h-[38px]" />}>
          <DateRangePicker />
        </Suspense>
      </header>
      <Suspense fallback={<div className="h-10 mb-5" />}>
        <TabNav projectId={currentProjectId} />
      </Suspense>
      {children}
    </div>
  );
}
