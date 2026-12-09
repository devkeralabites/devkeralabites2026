import { NextResponse } from "next/server";
import { isDatabaseConfigured, saveContactMessage } from "@/lib/db";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const subject = String(body.subject ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (name.length < 2) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (subject.length < 3 || message.length < 10) {
    return NextResponse.json(
      { error: "Please enter a subject and a short message (10+ characters)." },
      { status: 400 },
    );
  }

  let persistedToMysql = false;
  if (isDatabaseConfigured()) {
    await saveContactMessage({ name, email, phone, subject, message });
    persistedToMysql = true;
  }

  return NextResponse.json({
    ok: true,
    persistedToMysql,
    message:
      "Thanks for reaching out! Our Chathannoor kitchen team will reply shortly.",
  });
}

