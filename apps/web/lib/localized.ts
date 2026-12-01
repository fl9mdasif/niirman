import type { LocalizedText } from "@niirman/shared";

/** Picks the text for the current language out of a bilingual field. */
export const pick = (text: LocalizedText, locale: string) => (locale === "bn" ? text.bn : text.en);

/** Formats a number with Bangla digits on /bn and Latin digits otherwise (agent.md §6.7). */
export const formatNumber = (value: number, locale: string) =>
  new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US").format(value);

/** Money in taka, with the right digits for the language. */
export const formatTaka = (amount: number, locale: string) =>
  new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
