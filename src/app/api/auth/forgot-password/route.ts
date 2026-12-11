import { NextResponse } from "next/server";
import { generateOtp, hashOtp, type UserRole } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/brevo";
import {
  findUserByEmail,
  isDatabaseConfigured,
  savePasswordResetOtpInDb,
} from "@/lib/db";

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 },
      );
    }

    const body = (await request.json()) as { email?: string; role?: string };
    const role: UserRole = body.role === "admin" ? "admin" : "customer";
    const email = body.email?.trim().toLowerCase() || "";

    if (!email) {
      return NextResponse.json(
        { error: "Please enter your registered email address." },
        { status: 400 },
      );
    }

    const user = await findUserByEmail(email, role);
    if (!user) {
      return NextResponse.json(
        { error: "No registered account found with this email address." },
        { status: 404 },
      );
    }

    const otp = generateOtp();
    const otpHash = hashOtp(email, role, otp);
    await savePasswordResetOtpInDb({
      email,
      role,
      otpHash,
      expiresInMinutes: 10,
    });

    const mailResult = await sendOtpEmail({
      email: user.email,
      name: user.name,
      otp,
      isAdmin: role === "admin",
    });

    if (!mailResult.sent && !mailResult.devMode) {
      return NextResponse.json(
        { error: mailResult.error || "Failed to send OTP email via Brevo." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      message: mailResult.devMode
        ? "OTP generated (Brevo not configured — check server console)."
        : "A 6-digit OTP has been sent to your registered email.",
    });
  } catch (err) {
    console.error("[auth/forgot-password]", err);
    return NextResponse.json(
      { error: "Unable to send OTP right now." },
      { status: 500 },
    );
  }
}

