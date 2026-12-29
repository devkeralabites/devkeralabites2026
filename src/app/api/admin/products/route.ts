import { NextResponse } from "next/server";
import {
  getCategoriesAdminFromDb,
  getWeightLabelsFromDb,
} from "@/lib/admin-db";
import { getSession } from "@/lib/auth";
import {
  createProductInDb,
  getCatalogProducts,
  isDatabaseConfigured,
  type AdminProductInput,
} from "@/lib/db";

async function requireAdmin() {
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
  return null;
}

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  const [products, weights, categories] = await Promise.all([
    getCatalogProducts({ includeDrafts: true }),
    getWeightLabelsFromDb(),
    getCategoriesAdminFromDb(),
  ]);
  return NextResponse.json({ products, weights, categories });
}

export async function POST(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = (await request.json()) as Partial<AdminProductInput>;
    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Product name is required." },
        { status: 400 },
      );
    }

    const images = Array.isArray(body.images)
      ? body.images.filter((u): u is string => typeof u === "string" && Boolean(u.trim()))
      : [];

    const product = await createProductInDb({
      slug: body.slug,
      name: body.name,
      subtitle: body.subtitle || "",
      description: body.description || "",
      category: body.category || "chips",
      spiceLevel: body.spiceLevel || "mild",
      weightLabel: body.weightLabel || "",
      price: Number(body.price ?? 0),
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
      image: body.image || images[0] || "",
      images,
      variants: Array.isArray(body.variants) ? body.variants : undefined,
      stock: Number(body.stock ?? 0),
      isFeatured: Boolean(body.isFeatured),
      isDraft: Boolean(body.isDraft),
      ingredients: body.ingredients || "",
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("[admin/products POST]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product." },
      { status: 500 },
    );
  }
}

