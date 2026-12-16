import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  createUserAddressInDb,
  getUserAddressesFromDb,
  isDatabaseConfigured,
} from "@/lib/db";

export async function GET() {
  const session = await getSession("customer");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ addresses: [] });
  }

  const addresses = await getUserAddressesFromDb(session.userId);
  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  try {
    const session = await getSession("customer");
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 },
      );
    }

    const body = (await request.json()) as {
      label?: string;
      fullName?: string;
      phone?: string;
      streetAddress?: string;
      city?: string;
      state?: string;
      pincode?: string;
      isDefault?: boolean;
    };

    if (
      !body.fullName?.trim() ||
      !body.phone?.trim() ||
      !body.streetAddress?.trim() ||
      !body.city?.trim() ||
      !/^\d{6}$/.test(body.pincode?.trim() || "")
    ) {
      return NextResponse.json(
        { error: "Please fill in all required address fields (6-digit PIN code)." },
        { status: 400 },
      );
    }

    const address = await createUserAddressInDb({
      userId: session.userId,
      label: body.label?.trim() || "Home",
      fullName: body.fullName,
      phone: body.phone,
      streetAddress: body.streetAddress,
      city: body.city,
      state: body.state?.trim() || "Kerala",
      pincode: body.pincode!.trim(),
      isDefault: Boolean(body.isDefault),
    });

    const addresses = await getUserAddressesFromDb(session.userId);
    return NextResponse.json({ address, addresses }, { status: 201 });
  } catch (err) {
    console.error("[account/addresses POST]", err);
    return NextResponse.json(
      { error: "Unable to save address right now." },
      { status: 500 },
    );
  }
}

