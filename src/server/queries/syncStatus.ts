import { desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { syncLog } from "@/server/db/schema";

export function getLastSyncLog(projectId: string) {
  return (
    db
      .select()
      .from(syncLog)
      .where(eq(syncLog.projectId, projectId))
      .orderBy(desc(syncLog.startedAt))
      .limit(1)
      .get() ?? null
  );
}
