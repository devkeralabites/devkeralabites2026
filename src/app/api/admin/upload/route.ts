import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  deleteImageFromCloudinary,
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";
import {
  updateProductImageInDb,
  updateSiteContentImageInDb,
} from "@/lib/db";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  try {
    const session = await getSession("admin");
    if (!session) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 },
      );
    }

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          error:
            "Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local.",
        },
        { status: 503 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const productIdRaw = formData.get("productId");
    const contentKeyRaw = formData.get("contentKey");
    const publicIdRaw = formData.get("publicId");
    const folderRaw = formData.get("folder");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file to upload." },
        { status: 400 },
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files (PNG, JPG, WebP, AVIF) are allowed." },
        { status: 400 },
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be 10 MB or smaller." },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const result = await uploadImageToCloudinary({
      fileBuffer: Buffer.from(arrayBuffer),
      mimeType: file.type,
      publicId: typeof publicIdRaw === "string" ? publicIdRaw : undefined,
      folder: typeof folderRaw === "string" ? folderRaw : undefined,
    });

    const productId = productIdRaw ? Number(productIdRaw) : NaN;
    if (Number.isFinite(productId) && productId > 0) {
      await updateProductImageInDb(productId, result.secureUrl);
    } else if (typeof contentKeyRaw === "string" && contentKeyRaw.trim()) {
      await updateSiteContentImageInDb(contentKeyRaw, result.secureUrl);
    }

    return NextResponse.json({
      url: result.secureUrl,
      publicId: result.publicId,
      width: result.width,
      height: result.height,
    });
  } catch (err) {
    console.error("[admin/upload]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to upload to Cloudinary.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession("admin");
    if (!session) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 },
      );
    }

    const body = (await request.json().catch(() => ({}))) as { url?: string };
    const url = body.url?.trim();
    if (!url) {
      return NextResponse.json(
        { error: "Image URL is required." },
        { status: 400 },
      );
    }

    const deleted = await deleteImageFromCloudinary(url);
    return NextResponse.json({ ok: true, deleted });
  } catch (err) {
    console.error("[admin/upload DELETE]", err);
    return NextResponse.json(
      { error: "Failed to delete image from Cloudinary." },
      { status: 500 },
    );
  }
}

