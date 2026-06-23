export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startScheduledSync } = await import("@/server/sync/scheduler");
    startScheduledSync();
  }
}
