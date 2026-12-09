import { NextResponse } from "next/server";
import { createOrderInDb, isDatabaseConfigured } from "@/lib/db";
import {
  buildAuthoritativeOrder,
  validateCheckoutPayload,
} from "@/lib/order-service";
import {
  getRazorpayClient,
  getRazorpayPublicKey,
  isRazorpayConfigured,
} from "@/lib/razorpay";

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

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        code: "RAZORPAY_NOT_CONFIGURED",
        error:
          "Razorpay API keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your environment variables, or choose Cash on Delivery for preview testing.",
      },
      { status: 503 },
    );
  }

  try {
    const { record, totals } = await buildAuthoritativeOrder(
      validation.data,
      "razorpay",
    );

    const razorpay = getRazorpayClient();
    const amountPaise = Math.max(100, record.totalInr * 100);
    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: record.orderNumber,
      notes: {
        customerName: record.customerName,
        customerEmail: record.customerEmail,
        city: record.city,
      },
    });

    record.razorpayOrderId = rzpOrder.id;

    let persistedToMysql = false;
    if (isDatabaseConfigured()) {
      await createOrderInDb(record);
      persistedToMysql = true;
    }

    return NextResponse.json({
      orderNumber: record.orderNumber,
      razorpayOrderId: rzpOrder.id,
      amountPaise,
      currency: "INR",
      keyId: getRazorpayPublicKey(),
      totals,
      persistedToMysql,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to initialize Razorpay order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

