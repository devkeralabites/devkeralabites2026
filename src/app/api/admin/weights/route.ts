import { NextResponse } from "next/server";
import {
  createWeightLabelInDb,
  getWeightLabelsFromDb,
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
  const weights = await getWeightLabelsFromDb();
  return NextResponse.json({ weights });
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
      label?: string;
      sortOrder?: number;
      isActive?: boolean;
    };
    if (!body.label?.trim()) {
      return NextResponse.json(
        { error: "Weight label is required." },
        { status: 400 },
      );
    }
    const weight = await createWeightLabelInDb({
      label: body.label,
      sortOrder: Number(body.sortOrder ?? 0),
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ weight }, { status: 201 });
  } catch (err) {
    console.error("[admin/weights POST]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to create weight label.",
      },
      { status: 500 },
    );
  }
}

