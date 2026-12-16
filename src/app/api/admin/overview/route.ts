import { NextResponse } from "next/server";
import { getOverviewStatsFromDb } from "@/lib/admin-db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }
  const overview = await getOverviewStatsFromDb();
  return NextResponse.json({ overview });
}

