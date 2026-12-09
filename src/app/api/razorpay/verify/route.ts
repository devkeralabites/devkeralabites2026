import { NextResponse } from "next/server";
import { isDatabaseConfigured, markOrderPaidInDb } from "@/lib/db";
import {
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "@/lib/razorpay";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const razorpayOrderId = String(body.razorpay_order_id ?? "").trim();
  const razorpayPaymentId = String(body.razorpay_payment_id ?? "").trim();
  const razorpaySignature = String(body.razorpay_signature ?? "").trim();
  const orderNumber = String(body.orderNumber ?? "").trim();

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return NextResponse.json(
      { error: "Missing Razorpay payment verification fields." },
      { status: 400 },
    );
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      { error: "Razorpay keys are not configured on the server." },
      { status: 503 },
    );
  }

  const valid = verifyRazorpaySignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
  });

  if (!valid) {
    return NextResponse.json(
      { error: "Invalid Razorpay payment signature." },
      { status: 400 },
    );
  }

  let updatedOrder = null;
  if (isDatabaseConfigured()) {
    updatedOrder = await markOrderPaidInDb({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });
  }

  return NextResponse.json({
    verified: true,
    orderNumber: updatedOrder?.orderNumber || orderNumber,
    razorpayOrderId,
    razorpayPaymentId,
    order: updatedOrder,
  });
}

