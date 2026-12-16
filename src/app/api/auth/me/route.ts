import { NextResponse } from "next/server";
import { getSession, type UserRole } from "@/lib/auth";
import { findUserById, isDatabaseConfigured } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const role: UserRole =
      searchParams.get("role") === "admin" ? "admin" : "customer";

    const session = await getSession(role);
    if (!session) {
      return NextResponse.json({ user: null });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        user: {
          id: session.userId,
          name: session.name,
          email: session.email,
          phone: null,
          role: session.role,
        },
      });
    }

    const user = await findUserById(session.userId, role);
    return NextResponse.json({ user });
  } catch (err) {
    console.error("[auth/me]", err);
    return NextResponse.json({ user: null });
  }
}

