"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export interface SwitcherProject {
  id: string;
  name: string;
  businessGroup: string | null;
}

export function ProjectSwitcher({
  projects,
  currentProjectId,
}: {
  projects: SwitcherProject[];
  currentProjectId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const current = projects.find((p) => p.id === currentProjectId);

  const grouped = useMemo(() => {
    const map = new Map<string, SwitcherProject[]>();
    for (const p of projects) {
      const key = p.businessGroup ?? "Other";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(p);
    }
    return Array.from(map.entries());
  }, [projects]);

  function selectProject(id: string) {
    setOpen(false);
    router.push(`/p/${id}/overview`);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 bg-panel2 border border-border rounded-lg px-3 py-2 text-sm font-semibold hover:border-accent/60"
      >
        <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
        {current?.name ?? "Select project"}
        <span className="text-muted text-xs">▾</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1.5 w-72 max-h-96 overflow-y-auto bg-panel border border-border rounded-lg shadow-xl z-50 py-1.5">
            {projects.length === 0 && <div className="px-3 py-2 text-muted text-sm">No projects yet.</div>}
            {grouped.map(([group, items]) => (
              <div key={group} className="mb-1">
                <div className="px-3 py-1 text-[11px] uppercase tracking-wide text-muted">{group}</div>
                {items.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => selectProject(p.id)}
                    className={`w-full text-left px-3 py-1.5 text-sm hover:bg-panel2 ${
                      p.id === currentProjectId ? "text-accent" : "text-text"
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            ))}
            <div className="border-t border-border mt-1 pt-1">
              <a href="/settings" className="block px-3 py-1.5 text-sm text-muted hover:bg-panel2 hover:text-text">
                + Manage projects
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
