import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { sendOrderStatusEmail } from "@/lib/brevo";
import {
  isDatabaseConfigured,
  ORDER_STATUSES,
  type OrderStatus,
  updateOrderStatusInDb,
} from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> },
) {
  try {
    const session = await getSession("admin");
    if (!session) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 },
      );
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 },
      );
    }

    const { orderNumber } = await context.params;
    const body = (await request.json()) as { status?: string };
    const status = body.status as OrderStatus;

    if (!ORDER_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 },
      );
    }

    const updated = await updateOrderStatusInDb(orderNumber, status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // Notify customer via Brevo (non-blocking if Brevo isn't configured)
    await sendOrderStatusEmail({
      email: updated.customerEmail,
      name: updated.customerName,
      orderNumber: updated.orderNumber,
      status: updated.orderStatus,
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("[admin/orders PATCH]", err);
    return NextResponse.json(
      { error: "Unable to update order status." },
      { status: 500 },
    );
  }
}

