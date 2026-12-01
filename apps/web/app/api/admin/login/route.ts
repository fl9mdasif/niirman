import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_COOKIE, adminCookieOptions, checkAdminCredentials, signAdminToken } from "@/lib/admin-auth";

const bodySchema = z.object({ email: z.string().trim().min(1), password: z.string().min(1) });

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Enter an email and password" }, { status: 400 });
  }

  const { email, password } = parsed.data;
  if (!checkAdminCredentials(email, password)) {
    return NextResponse.json({ ok: false, error: "Incorrect email or password" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, signAdminToken(email), adminCookieOptions);
  return response;
}
