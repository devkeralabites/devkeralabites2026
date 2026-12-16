import { NextResponse } from "next/server";
import { hashOtp, hashPassword, type UserRole } from "@/lib/auth";
import {
  isDatabaseConfigured,
  updateUserPasswordInDb,
  verifyAndConsumeOtpInDb,
} from "@/lib/db";

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 },
      );
    }

    const body = (await request.json()) as {
      email?: string;
      otp?: string;
      newPassword?: string;
      role?: string;
    };

    const role: UserRole = body.role === "admin" ? "admin" : "customer";
    const email = body.email?.trim().toLowerCase() || "";
    const otp = body.otp?.trim() || "";
    const newPassword = body.newPassword || "";

    if (!email || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit OTP." },
        { status: 400 },
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400 },
      );
    }

    const valid = await verifyAndConsumeOtpInDb({
      email,
      role,
      otpHash: hashOtp(email, role, otp),
    });

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid or expired OTP. Please request a new code." },
        { status: 400 },
      );
    }

    const updated = await updateUserPasswordInDb(
      email,
      role,
      hashPassword(newPassword),
    );
    if (!updated) {
      return NextResponse.json(
        { error: "Account not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. You can now sign in.",
    });
  } catch (err) {
    console.error("[auth/reset-password]", err);
    return NextResponse.json(
      { error: "Unable to reset password right now." },
      { status: 500 },
    );
  }
}

