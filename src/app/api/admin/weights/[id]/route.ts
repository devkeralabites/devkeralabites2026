import { NextResponse } from "next/server";
import {
  deleteWeightLabelInDb,
  updateWeightLabelInDb,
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
  const weightId = Number(id);
  if (!Number.isInteger(weightId) || weightId <= 0) {
    return NextResponse.json({ error: "Invalid weight ID." }, { status: 400 });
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
    const weight = await updateWeightLabelInDb(weightId, {
      label: body.label,
      sortOrder: Number(body.sortOrder ?? 0),
      isActive: body.isActive ?? true,
    });
    if (!weight) {
      return NextResponse.json(
        { error: "Weight label not found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ weight });
  } catch (err) {
    console.error("[admin/weights PATCH]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update weight label.",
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
  const weightId = Number(id);
  if (!Number.isInteger(weightId) || weightId <= 0) {
    return NextResponse.json({ error: "Invalid weight ID." }, { status: 400 });
  }
  const deleted = await deleteWeightLabelInDb(weightId);
  if (!deleted) {
    return NextResponse.json(
      { error: "Weight label not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true });
}

