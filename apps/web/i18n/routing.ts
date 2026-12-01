import { defineRouting } from "next-intl/routing";

/** Where the visitor's language choice is kept. Shared with components/LanguageSwitch.tsx. */
export const LOCALE_COOKIE = { name: "NEXT_LOCALE", maxAge: 60 * 60 * 24 * 365 } as const;

/** Keep `locales` in step with @niirman/shared. */
export const routing = defineRouting({
  locales: ["en", "bn"],
  defaultLocale: "en",
  // The address is always niirman.com; the language comes from the switch in the header,
  // remembered in a cookie. Pages still render under app/[locale] behind the scenes.
  localePrefix: "never",
  localeCookie: { ...LOCALE_COOKIE, sameSite: "lax" },
  // Every language shares one URL, so there are no alternate URLs to announce.
  alternateLinks: false,
});
