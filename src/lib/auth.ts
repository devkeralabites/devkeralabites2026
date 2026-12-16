import crypto from "node:crypto";
import { cookies } from "next/headers";

export type UserRole = "customer" | "admin";

export type SessionPayload = {
  userId: number;
  email: string;
  name: string;
  role: UserRole;
  exp: number;
};

const COOKIE_NAMES: Record<UserRole, string> = {
  customer: "kb_session",
  admin: "kb_admin_session",
};

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.RAZORPAY_KEY_SECRET?.trim() ||
    "kerala-bites-dev-secret-change-in-production"
  );
}

/** Hashes a password with a random 16-byte salt using Node's scrypt. */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

/** Verifies a password against a stored salt:hash string in constant time. */
export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

/** Generates a cryptographically random 6-digit OTP string. */
export function generateOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

/** Deterministic HMAC-SHA256 hash of an OTP scoped by email and role. */
export function hashOtp(email: string, role: UserRole, otp: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(`${role}:${email.toLowerCase()}:${otp.trim()}`)
    .digest("hex");
}

function signToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token: string, expectedRole: UserRole): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (
      !parsed ||
      parsed.role !== expectedRole ||
      typeof parsed.userId !== "number" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: {
  id: number;
  email: string;
  name: string;
  role: UserRole;
}): Promise<void> {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const token = signToken(payload);
  const store = await cookies();
  store.set(COOKIE_NAMES[user.role], token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(role: UserRole): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAMES[role], "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(
  role: UserRole = "customer",
): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAMES[role])?.value;
  if (!token) return null;
  return verifyToken(token, role);
}

