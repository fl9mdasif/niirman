import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/admin-auth";
import { routing } from "./i18n/routing";

const handleLocale = createMiddleware(routing);

/**
 * Picks the language for a request: the visitor's saved choice (NEXT_LOCALE cookie), otherwise English.
 * The browser's own language is ignored on purpose, so first visits always open in English.
 *
 * The admin dashboard is gated here, not inside its layout: Cache Components can prerender a
 * static shell around a Server Component's own redirect()/cookies() check, which let an
 * unauthenticated request see real dashboard content before the dynamic part resolved. Proxy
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
    return NextResponse.next();
  }

  request.headers.delete("accept-language");
  return handleLocale(request);
}

export const config = {
  // Everything except API routes, Next.js internals and files with an extension (images,
  // frames, favicon). /admin stays IN this matcher on purpose — proxy() must run for it (the
  // branch above), unlike next-intl's locale handling, which it never reaches.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
