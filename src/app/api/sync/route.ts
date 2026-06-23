import { NextResponse } from "next/server";
import { z } from "zod";
import { syncProject } from "@/server/sync/syncProject";
import { resolvePreset } from "@/lib/dateRange";

const bodySchema = z.object({
  projectId: z.string().min(1),
  since: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function POST(request: Request) {
  let parsed;
  try {
    parsed = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const defaultRange = resolvePreset("last_2y");
  const since = parsed.since ?? defaultRange.since;
  const until = parsed.until ?? defaultRange.until;

  const result = await syncProject(parsed.projectId, { since, until, trigger: "manual" });
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
