import { NextResponse } from "next/server";
import {
  ensureSchemaAndSeed,
  getCatalogProducts,
  isDatabaseConfigured,
} from "@/lib/db";
import { isRazorpayConfigured } from "@/lib/razorpay";

export async function GET() {
  const databaseConfigured = isDatabaseConfigured();
  let databaseConnected = false;

  if (databaseConfigured) {
    try {
      await ensureSchemaAndSeed();
      databaseConnected = true;
    } catch {
      databaseConnected = false;
    }
  }

  const products = await getCatalogProducts();

  return NextResponse.json({
    ok: true,
    databaseConfigured,
    databaseConnected,
    razorpayConfigured: isRazorpayConfigured(),
    productCount: products.length,
  });
}

