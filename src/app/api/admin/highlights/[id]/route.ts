import { NextResponse } from "next/server";
import {
  deleteHeroHighlightInDb,
  updateHeroHighlightInDb,
} from "@/lib/admin-db";
import { getSession } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }
  const { id } = await context.params;
  const highlightId = Number(id);
  if (!Number.isInteger(highlightId) || highlightId <= 0) {
    return NextResponse.json(
      { error: "Invalid highlight ID." },
      { status: 400 },
    );
  }
  try {
    const body = (await request.json()) as {
      name?: string;
      image?: string;
      sortOrder?: number;
      isActive?: boolean;
    };
    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Highlight name is required." },
        { status: 400 },
      );
    }
    if (!body.image?.trim()) {
      return NextResponse.json(
        { error: "Highlight image is required." },
        { status: 400 },
      );
    }
    const highlight = await updateHeroHighlightInDb(highlightId, {
      name: body.name,
      image: body.image,
      sortOrder: Number(body.sortOrder ?? 0),
      isActive: body.isActive ?? true,
    });
    if (!highlight) {
      return NextResponse.json(
        { error: "Hero highlight not found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ highlight });
  } catch (err) {
    console.error("[admin/highlights PATCH]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to update hero highlight.",
      },
      { status: 500 },
    );
  }
}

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
  const { id } = await context.params;
  const highlightId = Number(id);
  if (!Number.isInteger(highlightId) || highlightId <= 0) {
    return NextResponse.json(
      { error: "Invalid highlight ID." },
      { status: 400 },
    );
  }
  const deleted = await deleteHeroHighlightInDb(highlightId);
  if (!deleted) {
    return NextResponse.json(
      { error: "Hero highlight not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true });
}

