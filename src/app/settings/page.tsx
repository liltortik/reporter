import { Suspense } from "react";
import Link from "next/link";
import { db } from "@/server/db";
import { projects } from "@/server/db/schema";
import { ProjectList } from "@/components/settings/ProjectList";
import { ProjectForm } from "@/components/settings/ProjectForm";
import { PageLoading } from "@/components/ui/PageLoading";

function SettingsContent() {
  const rows = db.select().from(projects).all();

  return (
    <>
      <ProjectList projects={rows} />
      <div className="mt-8">
        <h2 className="text-[15px] font-semibold mb-3">Add a project</h2>
        <ProjectForm />
      </div>
    </>
  );
}

export default function SettingsPage() {
  return (
    <div className="px-8 py-7 max-w-[1000px] mx-auto w-full">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-text mb-4"
      >
        <span aria-hidden>←</span> Back to dashboard
      </Link>
      <h1 className="text-xl font-bold mb-1">Projects</h1>
      <p className="text-muted text-sm mb-6">
        Each project is one Meta ad account, added explicitly here. The top-left switcher only ever shows what you
        add — nothing is auto-discovered.
      </p>
      <Suspense fallback={<PageLoading />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
