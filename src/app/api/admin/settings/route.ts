import { NextResponse } from "next/server";
import {
  getSiteSettingsFromDb,
  upsertSiteSettingsInDb,
} from "@/lib/admin-db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }
  const settings = await getSiteSettingsFromDb();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const session = await getSession("admin");
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }
  try {
    const body = (await request.json()) as {
      entries?: Array<{
        settingKey: string;
        settingValue: string;
        settingGroup?: string;
        label?: string;
      }>;
    };
    if (!Array.isArray(body.entries) || body.entries.length === 0) {
      return NextResponse.json(
        { error: "Settings entries array is required." },
        { status: 400 },
      );
    }
    const settings = await upsertSiteSettingsInDb(body.entries);
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("[admin/settings PUT]", err);
    return NextResponse.json(
      { error: "Failed to save settings." },
      { status: 500 },
    );
  }
}

