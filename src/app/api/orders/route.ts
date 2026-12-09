import { NextResponse } from "next/server";
import { createOrderInDb, isDatabaseConfigured } from "@/lib/db";
import {
  buildAuthoritativeOrder,
  validateCheckoutPayload,
} from "@/lib/order-service";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const validation = validateCheckoutPayload(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const { record } = await buildAuthoritativeOrder(validation.data, "cod");

    let persistedToMysql = false;
    if (isDatabaseConfigured()) {
      await createOrderInDb(record);
      persistedToMysql = true;
    }

    return NextResponse.json({
      orderNumber: record.orderNumber,
      persistedToMysql,
      order: {
        ...record,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to place order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

