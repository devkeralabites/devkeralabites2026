import { NextResponse } from "next/server";
import {
  createCategoryInDb,
  getCategoriesAdminFromDb,
} from "@/lib/admin-db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }
  const categories = await getCategoriesAdminFromDb();
  return NextResponse.json({ categories });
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
      name?: string;
      description?: string | null;
      sortOrder?: number;
      isActive?: boolean;
    };
    if (!body.slug?.trim() || !body.name?.trim()) {
      return NextResponse.json(
        { error: "Category slug and name are required." },
        { status: 400 },
      );
    }
    const category = await createCategoryInDb({
      slug: body.slug,
      name: body.name,
      description: body.description ?? null,
      sortOrder: Number(body.sortOrder ?? 0),
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("[admin/categories POST]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to create category.",
      },
      { status: 500 },
    );
  }
}

