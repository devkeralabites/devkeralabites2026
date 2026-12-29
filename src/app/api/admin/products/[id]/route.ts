import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  deleteImageFromCloudinary,
  extractCloudinaryPublicId,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import {
  deleteProductInDb,
  filterUnreferencedImageUrlsInDb,
  getProductImageUrlsByIdFromDb,
  isDatabaseConfigured,
  updateProductInDb,
  type AdminProductInput,
} from "@/lib/db";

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
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 },
    );
  }

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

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

    const product = await updateProductInDb(productId, {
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
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product });
  } catch (err) {
    console.error("[admin/products PATCH]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product." },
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
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 },
    );
  }

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  const imageUrls = await getProductImageUrlsByIdFromDb(productId);
  const deleted = await deleteProductInDb(productId);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  if (isCloudinaryConfigured() && imageUrls.length > 0) {
    try {
      const unreferencedUrls = await filterUnreferencedImageUrlsInDb(imageUrls);
      const publicIds = Array.from(
        new Set(
          unreferencedUrls
            .map((url) => extractCloudinaryPublicId(url))
            .filter((pid): pid is string => Boolean(pid)),
        ),
      );
      if (publicIds.length > 0) {
        const results = await Promise.allSettled(
          publicIds.map((pid) => deleteImageFromCloudinary(pid)),
        );
        for (const result of results) {
          if (result.status === "rejected") {
            console.error(
              "[admin/products DELETE] Cloudinary cleanup failed:",
              result.reason,
            );
          }
        }
      }
    } catch (err) {
      console.error("[admin/products DELETE] Cloudinary cleanup error:", err);
    }
  }

  return NextResponse.json({ ok: true });
}

