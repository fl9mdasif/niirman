import { defineRouting } from "next-intl/routing";

/** Keep in step with `locales` in @niirman/shared. */
export const routing = defineRouting({
  locales: ["en", "bn"],
  defaultLocale: "en",
  localePrefix: "always",
});
