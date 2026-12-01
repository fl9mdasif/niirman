import type { LocalizedText } from "@niirman/shared";

export type Stat = {
  slug: string;
  value: number;
  /** Shown straight after the number, for example "+" or "%". */
  suffix?: string;
  label: LocalizedText;
};

// PLACEHOLDER FIGURES. Replace with the client's real numbers before launch (agent.md §6.7).
export const stats: Stat[] = [
  { slug: "projects", value: 100, suffix: "+", label: { en: "Projects Completed", bn: "সম্পন্ন প্রকল্প" } },
  { slug: "years", value: 10, suffix: "+", label: { en: "Years Experience", bn: "বছরের অভিজ্ঞতা" } },
  { slug: "clients", value: 200, suffix: "+", label: { en: "Happy Clients", bn: "সন্তুষ্ট গ্রাহক" } },
  { slug: "districts", value: 5, suffix: "+", label: { en: "Districts Served", bn: "যে জেলাগুলোয় কাজ" } },
];
