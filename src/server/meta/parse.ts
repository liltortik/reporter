export type MetaAction = { action_type: string; value: string };

// Defensive insurance, not a known requirement: the raw Graph API Insights JSON returns
// plain numeric strings (e.g. "207.32"), unlike the locale-formatted strings Ads Manager's
// UI/CSV export produces. Stripping NBSP/spaces and thousands-commas is cheap and harmless
// either way.
export function parseMetaNumber(raw: unknown): number {
  if (raw === null || raw === undefined || raw === "") return 0;
  if (typeof raw === "number") return raw;
  const cleaned = String(raw).replace(/[ \s]/g, "").replace(/,/g, "");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function extractActionValue(
  actions: MetaAction[] | undefined,
  candidates: string[],
): { value: number; type: string } | null {
  if (!actions?.length) return null;
  for (const candidate of candidates) {
    const match = actions.find((a) => a.action_type === candidate);
    if (match) return { value: parseMetaNumber(match.value), type: match.action_type };
  }
  return null;
}

// Best-effort action_type candidates per common KPI label, used to find a project's
// configured primary/volume/secondary KPI inside an insights row's `actions` array.
// Not exhaustive or guaranteed correct for every account — confirm against a live
// account's actual `actions` payload when wiring a new project. A KPI with no match
// here (e.g. "Instagram Follows", which Meta's Marketing API does not expose at all)
// should resolve to `null`, surfaced in the UI as "Not available via API" rather than
// guessing.
export const KPI_ACTION_CANDIDATES: Record<string, string[]> = {
  "Instagram Profile Visits": ["onsite_conversion.instagram_profile_visit", "instagram_profile_visit"],
  "Profile Visits": ["onsite_conversion.instagram_profile_visit", "instagram_profile_visit"],
  "Post Engagement": ["post_engagement"],
  "Page Engagement": ["page_engagement"],
  "Landing Page Views": ["landing_page_view"],
  "Link Clicks": ["link_click"],
  Leads: ["lead", "onsite_conversion.lead_grouped"],
  Purchases: ["purchase", "omni_purchase"],
  "Video Views": ["video_view"],
};

export function resolveKpiActionValue(
  actions: MetaAction[] | undefined,
  kpiLabel: string | undefined,
): { value: number; type: string } | null {
  if (!kpiLabel) return null;
  const candidates = KPI_ACTION_CANDIDATES[kpiLabel];
  if (!candidates) return null;
  return extractActionValue(actions, candidates);
}
