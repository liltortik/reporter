"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import type { KpiConfig } from "@/server/db/schema";
import { ProjectForm } from "@/components/settings/ProjectForm";

export interface ProjectRow {
  id: string;
  name: string;
  adAccountId: string;
  businessGroup: string | null;
  accessTokenOverride: string | null;
  instagramUserId: string | null;
  kpiConfig: KpiConfig;
}

export function ProjectList({ projects }: { projects: ProjectRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Remove "${name}" from the switcher? This also deletes its synced data.`)) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    router.refresh();
  }

  if (projects.length === 0) {
    return (
      <div className="bg-panel border border-border rounded-xl p-5 text-muted text-sm">
        No projects yet — add one below.
      </div>
    );
  }

  return (
    <div className="bg-panel border border-border rounded-xl overflow-hidden overflow-x-auto">
      <table className="w-full text-[13px] border-collapse">
        <thead>
          <tr className="text-left text-muted">
            <th className="px-4 py-2.5 border-b border-border font-semibold">Name</th>
            <th className="px-4 py-2.5 border-b border-border font-semibold">Ad Account ID</th>
            <th className="px-4 py-2.5 border-b border-border font-semibold">Group</th>
            <th className="px-4 py-2.5 border-b border-border font-semibold">Primary KPI</th>
            <th className="px-4 py-2.5 border-b border-border font-semibold" />
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <Fragment key={p.id}>
              <tr className="hover:bg-white/[0.02]">
                <td className="px-4 py-2.5 border-b border-border font-semibold whitespace-nowrap">{p.name}</td>
                <td className="px-4 py-2.5 border-b border-border text-muted whitespace-nowrap">{p.adAccountId}</td>
                <td className="px-4 py-2.5 border-b border-border text-muted whitespace-nowrap">{p.businessGroup ?? "—"}</td>
                <td className="px-4 py-2.5 border-b border-border text-muted whitespace-nowrap">{p.kpiConfig.primaryKpi}</td>
                <td className="px-4 py-2.5 border-b border-border text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => setEditingId((id) => (id === p.id ? null : p.id))}
                      className="text-accent hover:underline text-[12px]"
                    >
                      {editingId === p.id ? "Close" : "Edit"}
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className="text-red-fg hover:underline text-[12px]"
                    >
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
              {editingId === p.id && (
                <tr>
                  <td colSpan={5} className="border-b border-border bg-panel2 p-4">
                    <ProjectForm
                      project={p}
                      onSaved={() => setEditingId(null)}
                      onCancel={() => setEditingId(null)}
                    />
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
