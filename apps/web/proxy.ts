import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/admin-auth";

/**
 * Gates the admin dashboard. This is done here, not inside its layout: Cache Components can
 * prerender a static shell around a Server Component's own redirect()/cookies() check, which let
 * an unauthenticated request see real dashboard content before the dynamic part resolved. Proxy
 * (Next 16's default Node.js-runtime middleware) runs before any of that, so the check is real
 * on every request, independent of how the page itself is rendered or cached. /api is excluded
 * from the matcher below, so this never runs for it; login/logout don't need a check.
 */
export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === "/admin/login") return NextResponse.next();
    const email = verifyAdminToken(request.cookies.get(ADMIN_COOKIE)?.value);
    if (!email) return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Everything except API routes, Next.js internals and files with an extension (images,
  // frames, favicon). Only the /admin branch above actually does anything.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
