import { NextResponse } from "next/server";
import { deletePageInDb, updatePageInDb } from "@/lib/admin-db";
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
  const pageId = Number(id);
  if (!Number.isInteger(pageId) || pageId <= 0) {
    return NextResponse.json({ error: "Invalid page ID." }, { status: 400 });
  }
  try {
    const body = (await request.json()) as {
      slug?: string;
      title?: string;
      pageType?: "blog" | "page";
      excerpt?: string | null;
      content?: string;
      coverImage?: string | null;
      author?: string | null;
      status?: "draft" | "published";
    };
    if (!body.slug?.trim() || !body.title?.trim()) {
      return NextResponse.json(
        { error: "Slug and title are required." },
        { status: 400 },
      );
    }
    const page = await updatePageInDb(pageId, {
      slug: body.slug,
      title: body.title,
      pageType: body.pageType === "page" ? "page" : "blog",
      excerpt: body.excerpt ?? null,
      content: body.content ?? "",
      coverImage: body.coverImage ?? null,
      author: body.author ?? null,
      status: body.status === "published" ? "published" : "draft",
    });
    if (!page) {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }
    return NextResponse.json({ page });
  } catch (err) {
    console.error("[admin/pages PATCH]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update page." },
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
  const pageId = Number(id);
  if (!Number.isInteger(pageId) || pageId <= 0) {
    return NextResponse.json({ error: "Invalid page ID." }, { status: 400 });
  }
  const deleted = await deletePageInDb(pageId);
  if (!deleted) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

