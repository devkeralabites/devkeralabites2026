import { NextResponse } from "next/server";
import {
  deleteCategoryInDb,
  updateCategoryInDb,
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
  const catId = Number(id);
  if (!Number.isInteger(catId) || catId <= 0) {
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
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
    const category = await updateCategoryInDb(catId, {
      slug: body.slug,
      name: body.name,
      description: body.description ?? null,
      sortOrder: Number(body.sortOrder ?? 0),
      isActive: body.isActive ?? true,
    });
    if (!category) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }
    return NextResponse.json({ category });
  } catch (err) {
    console.error("[admin/categories PATCH]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update category.",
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
  const catId = Number(id);
  if (!Number.isInteger(catId) || catId <= 0) {
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
  }
  const deleted = await deleteCategoryInDb(catId);
  if (!deleted) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

