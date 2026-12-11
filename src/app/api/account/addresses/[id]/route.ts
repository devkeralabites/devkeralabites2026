import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  deleteUserAddressInDb,
  getUserAddressesFromDb,
  isDatabaseConfigured,
  setDefaultUserAddressInDb,
} from "@/lib/db";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession("customer");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ addresses: [] });
  }

  const { id } = await context.params;
  const addressId = Number(id);
  if (!Number.isFinite(addressId)) {
    return NextResponse.json({ error: "Invalid address ID." }, { status: 400 });
  }

  await setDefaultUserAddressInDb(session.userId, addressId);
  const addresses = await getUserAddressesFromDb(session.userId);
  return NextResponse.json({ addresses });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession("customer");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ addresses: [] });
  }

  const { id } = await context.params;
  const addressId = Number(id);
  if (!Number.isFinite(addressId)) {
    return NextResponse.json({ error: "Invalid address ID." }, { status: 400 });
  }

  await deleteUserAddressInDb(session.userId, addressId);
  const addresses = await getUserAddressesFromDb(session.userId);
  return NextResponse.json({ addresses });
}

