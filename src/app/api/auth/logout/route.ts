import { NextResponse } from "next/server";
import { clearSessionCookie, type UserRole } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    let role: UserRole = "customer";
    try {
      const body = (await request.json()) as { role?: string };
      if (body?.role === "admin") role = "admin";
    } catch {
      // empty body defaults to customer
    }
    await clearSessionCookie(role);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}

