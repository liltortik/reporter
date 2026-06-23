import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { projects } from "@/server/db/schema";
import { projectInputSchema } from "@/lib/schemas";
import { normalizeAccountId } from "@/server/meta/client";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let body: Partial<ReturnType<typeof projectInputSchema.parse>>;
  try {
    body = projectInputSchema.partial().parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid project payload" }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.name !== undefined) updates.name = body.name;
  if (body.adAccountId !== undefined) updates.adAccountId = normalizeAccountId(body.adAccountId);
  if (body.businessGroup !== undefined) updates.businessGroup = body.businessGroup || null;
  if (body.accessTokenOverride !== undefined) updates.accessTokenOverride = body.accessTokenOverride || null;
  if (body.instagramUserId !== undefined) updates.instagramUserId = body.instagramUserId || null;
  if (body.kpiConfig !== undefined) updates.kpiConfig = body.kpiConfig;

  const row = db.update(projects).set(updates).where(eq(projects.id, id)).returning().get();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(row);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  db.delete(projects).where(eq(projects.id, id)).run();
  return NextResponse.json({ ok: true });
}
