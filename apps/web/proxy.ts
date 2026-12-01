import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const handleLocale = createMiddleware(routing);

/**
 * Picks the language for a request: the visitor's saved choice (NEXT_LOCALE cookie), otherwise English.
 * The browser's own language is ignored on purpose, so first visits always open in English.
 */
export default function proxy(request: NextRequest) {
  request.headers.delete("accept-language");
  return handleLocale(request);
}

export const config = {
  // Everything except API routes, Next.js internals and files with an extension (images, frames, favicon).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
