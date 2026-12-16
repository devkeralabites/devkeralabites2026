import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { deleteSiteContentInDb, isDatabaseConfigured } from "@/lib/db";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 },
    );
  }

  const { id } = await context.params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return NextResponse.json({ error: "Invalid content ID." }, { status: 400 });
  }

  const deleted = await deleteSiteContentInDb(itemId);
  if (!deleted) {
    return NextResponse.json({ error: "Content not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

