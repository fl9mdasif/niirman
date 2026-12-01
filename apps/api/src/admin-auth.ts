import { timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

/**
 * Only apps/web's own trusted server calls these routes (never the browser directly), with a
 * shared secret in a header. There is no per-visitor session here; the visitor-facing login and
 * JWT cookie live in apps/web, which then makes this server-to-server call on their behalf.
 */
export function requireAdminSecret(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.ADMIN_API_SECRET;
  const given = req.header("x-admin-secret");

  if (!expected) {
    res.status(503).json({ ok: false, error: "ADMIN_API_SECRET is not configured" });
    return;
  }
  if (!given || !safeEqual(given, expected)) {
    res.status(401).json({ ok: false, error: "Unauthorized" });
    return;
  }
  next();
}

/** Constant-time string comparison, so response timing can't leak how much of the secret matched. */
function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}
