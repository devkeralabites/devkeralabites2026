import { NextResponse } from "next/server";
import { getSalesAndPerformanceReportsFromDb } from "@/lib/admin-db";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }

  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const monthParam = searchParams.get("month");
  const dateParam = searchParams.get("date");

  const year = yearParam ? Number(yearParam) : null;
  const month = monthParam ? Number(monthParam) : null;
  const date =
    dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : null;

  const reports = await getSalesAndPerformanceReportsFromDb({
    year: year && Number.isInteger(year) ? year : null,
    month: month && Number.isInteger(month) ? month : null,
    date,
  });
  return NextResponse.json({ reports });
}
