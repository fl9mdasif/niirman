import "server-only";
import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import jwt from "jsonwebtoken";

export const ADMIN_COOKIE = "admin_session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

type AdminPayload = { email: string };

const secret = () => {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error("JWT_SECRET is not configured");
  return value;
};

/** Constant-time string comparison, so response timing can't leak how much of a secret matched. */
function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

/** True only when both the email and password match the configured admin account. */
export function checkAdminCredentials(email: string, password: string) {
  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedEmail || !expectedPassword) return false;
  return safeEqual(email, expectedEmail) && safeEqual(password, expectedPassword);
}

export function signAdminToken(email: string) {
  return jwt.sign({ email } satisfies AdminPayload, secret(), { expiresIn: COOKIE_MAX_AGE });
}

/** Returns the signed-in admin's email, or null if the token is missing, expired or invalid. */
export function verifyAdminToken(token: string | undefined): string | null {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, secret());
    return typeof payload === "object" && typeof payload.email === "string" ? payload.email : null;
  } catch {
    return null;
  }
}

/** The signed-in admin's email, read from the request's own cookie — or null if not signed in. */
export async function currentAdmin(): Promise<string | null> {
  // jwt.verify() reads Date.now() internally, which Cache Components flags as an unstable
  // value during the static-shell stage. connection() forces this render fully dynamic first.
  await connection();
  return verifyAdminToken((await cookies()).get(ADMIN_COOKIE)?.value);
}

export const adminCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: COOKIE_MAX_AGE,
};
