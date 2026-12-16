import { NextResponse } from "next/server";
import { updateProductStockInDb } from "@/lib/admin-db";
import { getSession } from "@/lib/auth";

export async function PATCH(request: Request) {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }
  try {
    const body = (await request.json()) as {
      productId?: number;
      stock?: number;
    };
    const productId = Number(body.productId);
    const stock = Number(body.stock);
    if (
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !Number.isFinite(stock) ||
      stock < 0
    ) {
      return NextResponse.json(
        { error: "Valid productId and non-negative stock required." },
        { status: 400 },
      );
    }
    const ok = await updateProductStockInDb(productId, stock);
    if (!ok) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, stock: Math.round(stock) });
  } catch (err) {
    console.error("[admin/inventory PATCH]", err);
    return NextResponse.json(
      { error: "Failed to update inventory stock." },
      { status: 500 },
    );
  }
}

