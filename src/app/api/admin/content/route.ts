import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  getAllSiteContentAdminFromDb,
  isDatabaseConfigured,
  upsertSiteContentInDb,
} from "@/lib/db";

export async function GET() {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ items: [] });
  }
  const items = await getAllSiteContentAdminFromDb();
  return NextResponse.json({ items });
}

async function handleUpsert(request: Request) {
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

  try {
    const body = (await request.json()) as {
      id?: number;
      section?: string;
      contentKey?: string;
      title?: string | null;
      subtitle?: string | null;
      body?: string | null;
      image?: string | null;
      ctaLabel?: string | null;
      ctaHref?: string | null;
      sortOrder?: number;
      isActive?: boolean;
    };

    if (!body.section?.trim() || !body.contentKey?.trim()) {
      return NextResponse.json(
        { error: "Section and content key are required." },
        { status: 400 },
      );
    }

    const item = await upsertSiteContentInDb({
      id: body.id ? Number(body.id) : undefined,
      section: body.section,
      contentKey: body.contentKey,
      title: body.title ?? null,
      subtitle: body.subtitle ?? null,
      body: body.body ?? null,
      image: body.image ?? null,
      ctaLabel: body.ctaLabel ?? null,
      ctaHref: body.ctaHref ?? null,
      sortOrder: Number(body.sortOrder ?? 0),
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ item });
  } catch (err) {
    console.error("[admin/content upsert]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save content." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  return handleUpsert(request);
}

export async function PATCH(request: Request) {
  return handleUpsert(request);
}

