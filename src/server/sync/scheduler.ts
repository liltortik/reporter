import { db } from "@/server/db";
import { projects } from "@/server/db/schema";
import { syncProject } from "@/server/sync/syncProject";
import { toISODate } from "@/lib/dateRange";

// Module-scope guard: prevents a second setInterval starting if register() ever
// runs more than once in the same process (e.g. across a dev-mode HMR reload of
// this module).
let intervalHandle: ReturnType<typeof setInterval> | null = null;

async function syncAllProjects(trigger: "boot" | "scheduled") {
  const allProjects = db.select({ id: projects.id }).from(projects).all();
  const until = toISODate(new Date());
  const since = toISODate(new Date(Date.now() - 2 * 86_400_000)); // rolling 2-day window catches late-attributed conversions
  for (const p of allProjects) {
    await syncProject(p.id, { since, until, trigger }).catch(() => {
      // syncProject already records its own sync_log error row; nothing more to do here.
    });
  }
}

export function startScheduledSync() {
  if (intervalHandle) return;

  const inProduction = process.env.NODE_ENV === "production";
  const enabledInDev = process.env.ENABLE_SYNC_IN_DEV === "1";
  if (!inProduction && !enabledInDev) return;

  const hours = Number(process.env.SYNC_INTERVAL_HOURS ?? 6);
  const ms = hours * 60 * 60 * 1000;

  void syncAllProjects("boot");
  intervalHandle = setInterval(() => {
    void syncAllProjects("scheduled");
  }, ms);
}
