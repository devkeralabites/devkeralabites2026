export type EmailAttachment = {
  name: string;
  content: string; // Base64-encoded file contents
};

type SendEmailParams = {
  toEmail: string;
  toName?: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  attachments?: EmailAttachment[];
};

export type SendEmailResult = {
  sent: boolean;
  devMode?: boolean;
  error?: string;
};

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

export function isBrevoConfigured(): boolean {
  return Boolean(
    process.env.BREVO_API_KEY?.trim() && process.env.BREVO_SENDER_EMAIL?.trim(),
  );
}

/** Sends a transactional email via Brevo REST API v3. */
export async function sendBrevoEmail(
  params: SendEmailParams,
): Promise<SendEmailResult> {
  if (!isBrevoConfigured()) {
    console.warn(
      `[Brevo dev fallback] Email to ${params.toEmail} | Subject: ${params.subject}\n${params.textContent}`,
    );
    return { sent: false, devMode: true };
  }

  try {
    const res = await fetch(BREVO_ENDPOINT, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": process.env.BREVO_API_KEY!.trim(),
      },
      body: JSON.stringify({
        sender: {
          email: process.env.BREVO_SENDER_EMAIL!.trim(),
          name: process.env.BREVO_SENDER_NAME?.trim() || "Kerala Bites",
        },
        to: [
          {
            email: params.toEmail,
            name: params.toName || params.toEmail,
          },
        ],
        subject: params.subject,
        htmlContent: params.htmlContent,
        textContent: params.textContent,
        ...(params.attachments && params.attachments.length > 0
          ? { attachment: params.attachments }
          : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("[Brevo API error]", res.status, errText);
      return { sent: false, error: `Brevo error (${res.status})` };
    }

    return { sent: true };
  } catch (err) {
    console.error("[Brevo network error]", err);
    return { sent: false, error: "Network error sending email via Brevo." };
  }
}

export async function sendOtpEmail(params: {
  email: string;
  name?: string;
  otp: string;
  isAdmin?: boolean;
}): Promise<SendEmailResult> {
  const portal = params.isAdmin ? "Admin Portal" : "Account";
  const subject = `Your Kerala Bites ${portal} Password Reset OTP`;
  const textContent = [
    `Hi ${params.name || "there"},`,
    "",
    `Your 6-digit password reset OTP for Kerala Bites (${portal}) is: ${params.otp}`,
    "",
    "This code expires in 10 minutes. If you did not request a password reset, you can safely ignore this email.",
    "",
    "— Kerala Bites · The Friends' Food Company",
  ].join("\n");

  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px;background:#fffaf0;border:2px solid #153b27;color:#153b27;">
      <p style="font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#006a2c;margin:0 0 8px;">
        Kerala Bites · ${portal}
      </p>
      <h2 style="margin:0 0 14px;font-size:24px;text-transform:uppercase;color:#153b27;">
        Password Reset OTP
      </h2>
      <p style="font-size:14px;line-height:1.6;margin:0 0 18px;">
        Hi ${params.name || "there"}, use the 6-digit verification code below to reset your password. This code is valid for <strong>10 minutes</strong>.
      </p>
      <div style="background:#153b27;color:#ffffff;font-size:32px;font-weight:900;letter-spacing:0.28em;text-align:center;padding:18px 16px;margin:0 0 18px;">
        ${params.otp}
      </div>
      <p style="font-size:12px;color:#405a53;margin:0;">
        If you did not request this code, please ignore this email.
      </p>
    </div>
  `;

  return sendBrevoEmail({
    toEmail: params.email,
    toName: params.name,
    subject,
    htmlContent,
    textContent,
  });
}

const STATUS_DESCRIPTIONS: Record<string, string> = {
  placed: "Your order has been received.",
  confirmed: "Your order is confirmed and queued for fresh packing.",
  packed: "Your Kerala snacks have been freshly packed and are ready for dispatch.",
  shipped: "Your order has been handed over to our courier partner.",
  delivered: "Your order has been delivered. Enjoy the crunch!",
  cancelled: "Your order has been cancelled.",
};

export async function sendOrderStatusEmail(params: {
  email: string;
  name: string;
  orderNumber: string;
  status: string;
}): Promise<SendEmailResult> {
  const statusLabel = params.status.toUpperCase();
  const detail =
    STATUS_DESCRIPTIONS[params.status] || `Your order status is now ${statusLabel}.`;

  const subject = `Order ${params.orderNumber} Update: ${statusLabel}`;
  const textContent = [
    `Hi ${params.name},`,
    "",
    `Your Kerala Bites order ${params.orderNumber} status has been updated to: ${statusLabel}.`,
    detail,
    "",
    "— Kerala Bites · The Friends' Food Company",
  ].join("\n");

  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px;background:#fffaf0;border:2px solid #153b27;color:#153b27;">
      <p style="font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#006a2c;margin:0 0 8px;">
        Kerala Bites Order Update
      </p>
      <h2 style="margin:0 0 12px;font-size:22px;text-transform:uppercase;color:#153b27;">
        Order ${params.orderNumber}
      </h2>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px;">
        Hi ${params.name}, ${detail}
      </p>
      <div style="display:inline-block;background:#006a2c;color:#ffffff;font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;padding:10px 18px;">
        Status: ${statusLabel}
      </div>
    </div>
  `;

  return sendBrevoEmail({
    toEmail: params.email,
    toName: params.name,
    subject,
    htmlContent,
    textContent,
  });
}

