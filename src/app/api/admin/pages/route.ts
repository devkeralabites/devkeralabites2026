import { NextResponse } from "next/server";
import { createPageInDb, getPagesAdminFromDb } from "@/lib/admin-db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }
  const pages = await getPagesAdminFromDb();
  return NextResponse.json({ pages });
}

export async function POST(request: Request) {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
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
    const page = await createPageInDb({
      slug: body.slug,
      title: body.title,
      pageType: body.pageType === "page" ? "page" : "blog",
      excerpt: body.excerpt ?? null,
      content: body.content ?? "",
      coverImage: body.coverImage ?? null,
      author: body.author ?? null,
      status: body.status === "published" ? "published" : "draft",
    });
    return NextResponse.json({ page }, { status: 201 });
  } catch (err) {
    console.error("[admin/pages POST]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create page." },
      { status: 500 },
    );
  }
}

