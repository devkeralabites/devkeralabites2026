import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getOrdersByEmailFromDb, isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  const session = await getSession("customer");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ orders: [] });
  }

  const orders = await getOrdersByEmailFromDb(session.email);
  return NextResponse.json({ orders });
}

