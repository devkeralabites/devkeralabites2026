import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAllOrdersFromDb, isDatabaseConfigured } from "@/lib/db";

export async function GET(request: Request) {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ orders: [] });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || undefined;
  const orders = await getAllOrdersFromDb(status);
  return NextResponse.json({ orders });
}

