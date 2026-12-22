import { NextResponse } from "next/server";
import {
  createHeroHighlightInDb,
  getHeroHighlightsAdminFromDb,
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
  const highlights = await getHeroHighlightsAdminFromDb();
  return NextResponse.json({ highlights });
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
    const highlight = await createHeroHighlightInDb({
      name: body.name,
      image: body.image,
      sortOrder: Number(body.sortOrder ?? 0),
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ highlight }, { status: 201 });
  } catch (err) {
    console.error("[admin/highlights POST]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to create hero highlight.",
      },
      { status: 500 },
    );
  }
}

