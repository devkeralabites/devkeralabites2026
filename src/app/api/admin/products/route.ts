import { NextResponse } from "next/server";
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

  const products = await getCatalogProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = (await request.json()) as Partial<AdminProductInput>;
    if (!body.name?.trim() || !body.slug?.trim()) {
      return NextResponse.json(
        { error: "Product name and slug are required." },
        { status: 400 },
      );
    }

    const product = await createProductInDb({
      slug: body.slug,
      name: body.name,
      subtitle: body.subtitle || "",
      description: body.description || "",
      category: body.category || "chips",
      spiceLevel: body.spiceLevel || "mild",
      weightLabel: body.weightLabel || "150 g",
      price: Number(body.price ?? 0),
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
      badge: body.badge || null,
      accent: body.accent || "#b4cd72",
      image: body.image || "",
      stock: Number(body.stock ?? 0),
      isFeatured: Boolean(body.isFeatured),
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

