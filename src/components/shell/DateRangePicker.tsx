"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PRESETS, resolvePreset, type Preset } from "@/lib/dateRange";

const PRESET_LABELS: Record<Preset, string> = {
  today: "Today",
  yesterday: "Yesterday",
  last_7d: "Last 7 Days",
  last_30d: "Last 30 Days",
  this_month: "This Month",
  last_month: "Last Month",
  last_90d: "Last 90 Days",
  last_2y: "Last 2 Years",
};

export function DateRangePicker() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const preset = (searchParams.get("preset") as Preset | "custom") || "last_2y";
  const since = searchParams.get("since") ?? "";
  const until = searchParams.get("until") ?? "";

  function pushParams(next: Record<string, string | undefined>) {
    const qs = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) qs.set(k, v);
      else qs.delete(k);
    }
    router.push(`${pathname}?${qs.toString()}`);
  }

  function onPresetChange(value: string) {
    if (value === "custom") {
      pushParams({ preset: "custom" });
      return;
    }
    const range = resolvePreset(value as Preset);
    pushParams({ preset: value, since: range.since, until: range.until });
  }

  return (
    <div className="flex gap-2 items-center flex-wrap justify-end">
      <select
        value={preset}
        onChange={(e) => onPresetChange(e.target.value)}
        className="bg-panel2 text-text border border-border rounded-lg px-3 py-2 text-[13px]"
      >
        {PRESETS.map((p) => (
          <option key={p} value={p}>
            {PRESET_LABELS[p]}
          </option>
        ))}
        <option value="custom">Custom range</option>
      </select>
      {preset === "custom" && (
        <>
          <input
            type="date"
            value={since}
            onChange={(e) => pushParams({ preset: "custom", since: e.target.value })}
            className="bg-panel2 text-text border border-border rounded-lg px-3 py-2 text-[13px]"
          />
          <span className="text-muted">to</span>
          <input
            type="date"
            value={until}
            onChange={(e) => pushParams({ preset: "custom", until: e.target.value })}
            className="bg-panel2 text-text border border-border rounded-lg px-3 py-2 text-[13px]"
          />
        </>
      )}
    </div>
  );
}
