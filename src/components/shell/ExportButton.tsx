"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resolveRangeFromParams } from "@/lib/dateRange";

const SECTIONS = [
  { key: "overview", label: "Overview", note: "KPIs, trend & campaign charts, recommendations" },
  { key: "campaigns", label: "Campaigns", note: "Spend, reach & results table" },
  { key: "audiences", label: "Audiences", note: "Region, age & gender breakdowns" },
  { key: "creatives", label: "Creatives", note: "Per-ad performance table" },
  { key: "placements", label: "Placements", note: "Placement, platform & device breakdowns" },
] as const;

type SectionKey = (typeof SECTIONS)[number]["key"];

export function ExportButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<SectionKey>>(new Set(SECTIONS.map((s) => s.key)));

  const range = useMemo(() => {
    const sp: Record<string, string | undefined> = {};
    for (const [k, v] of searchParams.entries()) sp[k] = v;
    return resolveRangeFromParams(sp);
  }, [searchParams]);

  function toggle(key: SectionKey) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function exportReport() {
    const ordered = SECTIONS.filter((s) => selected.has(s.key)).map((s) => s.key);
    if (ordered.length === 0) return;
    const qs = new URLSearchParams();
    qs.set("sections", ordered.join(","));
    for (const key of ["preset", "since", "until"]) {
      const v = searchParams.get(key);
      if (v) qs.set(key, v);
    }
    setOpen(false);
    router.push(`/export/${projectId}?${qs.toString()}`);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="bg-panel2 border border-border rounded-md px-2.5 py-1.5 text-[12px] font-semibold text-text hover:border-accent/60"
      >
        Export PDF
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md bg-panel border border-border rounded-xl shadow-xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[16px] font-semibold text-text">Export report to PDF</h2>
            <p className="text-[12px] text-muted mt-1">Choose which sections to include in the PDF.</p>

            <div className="mt-3 mb-4 bg-panel2 border border-border rounded-lg px-3 py-2">
              <div className="text-[11px] text-muted uppercase tracking-wide">Date range</div>
              <div className="text-[13px] text-text mt-0.5">
                {range.since} &rarr; {range.until}
              </div>
            </div>

            <div className="space-y-2.5">
              {SECTIONS.map((s) => (
                <label key={s.key} className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected.has(s.key)}
                    onChange={() => toggle(s.key)}
                    className="mt-0.5 w-4 h-4 rounded border border-border bg-panel2 accent-accent"
                  />
                  <span className="leading-tight">
                    <span className="block text-[13px] text-text font-medium">{s.label}</span>
                    <span className="block text-[11px] text-muted">{s.note}</span>
                  </span>
                </label>
              ))}
            </div>

            <div className="flex gap-2 justify-end mt-5">
              <button
                onClick={() => setOpen(false)}
                className="bg-panel2 border border-border rounded-lg px-4 py-2 text-[13px] font-semibold text-text hover:border-accent/60"
              >
                Cancel
              </button>
              <button
                onClick={exportReport}
                disabled={selected.size === 0}
                className="bg-accent text-[#0d0f12] font-semibold rounded-lg px-4 py-2 text-[13px] disabled:opacity-50"
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
