import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { projects } from "@/server/db/schema";
import { projectInputSchema } from "@/lib/schemas";
import { normalizeAccountId } from "@/server/meta/client";

export async function GET() {
  const rows = db.select().from(projects).all();
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  let body: ReturnType<typeof projectInputSchema.parse>;
  try {
    body = projectInputSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid project payload" }, { status: 400 });
  }

  const now = new Date();
  const row = db
    .insert(projects)
    .values({
      id: randomUUID(),
      name: body.name,
      adAccountId: normalizeAccountId(body.adAccountId),
      businessGroup: body.businessGroup || null,
      accessTokenOverride: body.accessTokenOverride || null,
      instagramUserId: body.instagramUserId || null,
      kpiConfig: body.kpiConfig,
      createdAt: now,
      updatedAt: now,
    })
    .returning()
    .get();

  return NextResponse.json(row, { status: 201 });
}
