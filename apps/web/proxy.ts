import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/** Sends `/` and paths without a language to the right `/en` or `/bn` URL. */
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next.js internals and files with an extension (images, frames, favicon).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
