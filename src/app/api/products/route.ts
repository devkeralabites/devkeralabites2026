import { NextResponse } from "next/server";
import { getCatalogProducts } from "@/lib/db";

export async function GET() {
  const products = await getCatalogProducts();
  return NextResponse.json({ products });
}

