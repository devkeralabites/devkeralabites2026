import { NextResponse } from "next/server";
import { getOrderByNumberFromDb, isDatabaseConfigured } from "@/lib/db";

export async function GET(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await context.params;
  const cleanOrderNumber = orderNumber.trim().toUpperCase();

  if (!cleanOrderNumber) {
    return NextResponse.json(
      { error: "Order number is required." },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        code: "DB_NOT_CONFIGURED",
        error:
          "MySQL database is not configured yet in this environment. Add MYSQL_* credentials to track saved orders.",
      },
      { status: 503 },
    );
  }

  try {
    const order = await getOrderByNumberFromDb(cleanOrderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const contact = searchParams.get("contact")?.trim().toLowerCase();
    if (contact) {
      const normalizedPhone = order.customerPhone.replace(/\D/g, "");
      const queryDigits = contact.replace(/\D/g, "");
      const emailMatch = order.customerEmail.toLowerCase() === contact;
      const phoneMatch =
        queryDigits.length >= 6 && normalizedPhone.endsWith(queryDigits);
      if (!emailMatch && !phoneMatch) {
        return NextResponse.json(
          { error: "Order number and email/phone do not match." },
          { status: 403 },
        );
      }
    }

    return NextResponse.json({ order });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

