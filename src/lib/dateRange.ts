import { format, subDays, startOfMonth, endOfMonth, subMonths, subYears, differenceInCalendarDays } from "date-fns";

export type DateRange = { since: string; until: string };

export const PRESETS = [
  "today",
  "yesterday",
  "last_7d",
  "last_30d",
  "this_month",
  "last_month",
  "last_90d",
  "last_2y",
] as const;
export type Preset = (typeof PRESETS)[number];

export function toISODate(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function resolvePreset(preset: Preset, today: Date = new Date()): DateRange {
  switch (preset) {
    case "today":
      return { since: toISODate(today), until: toISODate(today) };
    case "yesterday": {
      const y = subDays(today, 1);
      return { since: toISODate(y), until: toISODate(y) };
    }
    case "last_7d":
      return { since: toISODate(subDays(today, 6)), until: toISODate(today) };
    case "last_30d":
      return { since: toISODate(subDays(today, 29)), until: toISODate(today) };
    case "this_month":
      return { since: toISODate(startOfMonth(today)), until: toISODate(today) };
    case "last_month": {
      const lastMonth = subMonths(today, 1);
      return { since: toISODate(startOfMonth(lastMonth)), until: toISODate(endOfMonth(lastMonth)) };
    }
    case "last_90d":
      return { since: toISODate(subDays(today, 89)), until: toISODate(today) };
    case "last_2y":
      return { since: toISODate(subYears(today, 2)), until: toISODate(today) };
  }
}

export function resolveRangeFromParams(sp: Record<string, string | undefined>): DateRange {
  if (sp.since && sp.until) return { since: sp.since, until: sp.until };
  const preset = (sp.preset as Preset | undefined) ?? "last_2y";
  return resolvePreset(PRESETS.includes(preset) ? preset : "last_2y");
}

// Same-length window immediately preceding the given range, for period-over-period deltas.
export function priorPeriod({ since, until }: DateRange): DateRange {
  const sinceDate = new Date(`${since}T00:00:00`);
  const untilDate = new Date(`${until}T00:00:00`);
  const lengthDays = differenceInCalendarDays(untilDate, sinceDate) + 1;
  const priorUntil = subDays(sinceDate, 1);
  const priorSince = subDays(priorUntil, lengthDays - 1);
  return { since: toISODate(priorSince), until: toISODate(priorUntil) };
}
