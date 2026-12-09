import { NextResponse } from "next/server";
import { isDatabaseConfigured, saveNewsletterEmail } from "@/lib/db";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const email = String(body.email ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  let persistedToMysql = false;
  if (isDatabaseConfigured()) {
    await saveNewsletterEmail(email);
    persistedToMysql = true;
  }

  return NextResponse.json({
    ok: true,
    persistedToMysql,
    message: persistedToMysql
      ? "Welcome to the Kerala Bites snack pack!"
      : "Subscribed for this preview session.",
  });
}

