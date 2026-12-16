import { NextResponse } from "next/server";
import { getAdminCustomersFromDb } from "@/lib/admin-db";
import { getSession } from "@/lib/auth";
import {
  isBrevoConfigured,
  sendBrevoEmail,
  type EmailAttachment,
} from "@/lib/brevo";

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB per file

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\r?\n/g, "<br/>");
}

export async function POST(request: Request) {
  try {
    const session = await getSession("admin");
    if (!session) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 },
      );
    }

    const formData = await request.formData();
    const subject = String(formData.get("subject") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();
    const emailsRaw = formData.get("emails");

    if (!subject || !content) {
      return NextResponse.json(
        { error: "Subject and email content are required." },
        { status: 400 },
      );
    }

    const allCustomers = await getAdminCustomersFromDb();
    let recipients = allCustomers;

    if (typeof emailsRaw === "string" && emailsRaw.trim()) {
      try {
        const parsed = JSON.parse(emailsRaw) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const allowed = new Set(parsed.map((e) => e.toLowerCase()));
          recipients = allCustomers.filter((c) =>
            allowed.has(c.email.toLowerCase()),
          );
        }
      } catch {
        // Fallback to all customers
      }
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { error: "No customer recipients found." },
        { status: 400 },
      );
    }

    const attachments: EmailAttachment[] = [];
    const files = formData.getAll("files");
    for (const entry of files) {
      if (!(entry instanceof File) || entry.size === 0) continue;
      if (entry.size > MAX_ATTACHMENT_BYTES) {
        return NextResponse.json(
          { error: `Attachment "${entry.name}" exceeds the 10 MB limit.` },
          { status: 400 },
        );
      }
      const buffer = Buffer.from(await entry.arrayBuffer());
      attachments.push({
        name: entry.name,
        content: buffer.toString("base64"),
      });
    }

    const htmlContent = `
      <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#ffffff;border:1px solid #d6e2d9;color:#153b27;">
        <div style="font-size:14px;line-height:1.65;">${escapeHtml(content)}</div>
      </div>
    `;

    const brevoReady = isBrevoConfigured();
    let sentCount = 0;
    let failedCount = 0;

    for (const recipient of recipients) {
      const result = await sendBrevoEmail({
        toEmail: recipient.email,
        toName: recipient.name,
        subject,
        htmlContent,
        textContent: content,
        attachments,
      });
      if (result.sent || result.devMode) {
        sentCount += 1;
      } else {
        failedCount += 1;
      }
    }

    return NextResponse.json({
      sentCount,
      failedCount,
      total: recipients.length,
      attachmentsCount: attachments.length,
      devMode: !brevoReady,
    });
  } catch (err) {
    console.error("[admin/customers/bulk-email POST]", err);
    return NextResponse.json(
      { error: "Failed to send bulk email." },
      { status: 500 },
    );
  }
}

