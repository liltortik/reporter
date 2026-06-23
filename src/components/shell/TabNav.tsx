"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "campaigns", label: "Campaigns" },
  { key: "audiences", label: "Audiences" },
  { key: "creatives", label: "Creatives" },
  { key: "placements", label: "Placements" },
  { key: "instagram", label: "Instagram" },
];

export function TabNav({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const qs = searchParams.toString();

  return (
    <div className="flex gap-1.5 mb-5 flex-wrap">
      {TABS.map((tab) => {
        const base = `/p/${projectId}/${tab.key}`;
        const href = qs ? `${base}?${qs}` : base;
        const active = pathname?.startsWith(base);
        return (
          <Link
            key={tab.key}
            href={href}
            className={`rounded-lg px-[18px] py-2 text-[13px] font-semibold border ${
              active ? "bg-accent text-[#0d0f12] border-accent" : "bg-panel text-muted border-border hover:text-text"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
