import type { LocalizedText } from "@niirman/shared";

export type Step = {
  slug: string;
  icon: "pencil" | "clipboard" | "hammer" | "search";
  title: LocalizedText;
  body: LocalizedText;
};

/** Design → Plan → Build → Supervise (agent.md §6.6). */
export const steps: Step[] = [
  {
    slug: "design",
    icon: "pencil",
    title: { en: "Design", bn: "ডিজাইন" },
    body: {
      en: "We draw the plan around your land, budget and the way your family lives.",
      bn: "আপনার জমি, বাজেট আর পরিবারের চলাফেরা মাথায় রেখে নকশা করি।",
    },
  },
  {
    slug: "plan",
    icon: "clipboard",
    title: { en: "Plan", bn: "পরিকল্পনা" },
    body: {
      en: "Structure, materials and cost are settled before anyone breaks ground.",
      bn: "কাজ শুরুর আগেই কাঠামো, সামগ্রী আর খরচ ঠিক করে নেওয়া হয়।",
    },
  },
  {
    slug: "build",
    icon: "hammer",
    title: { en: "Build", bn: "নির্মাণ" },
    body: {
      en: "Work runs to the drawing, with materials delivered from our own market.",
      bn: "নকশা অনুযায়ী কাজ চলে, সামগ্রী আসে আমাদের নিজস্ব বাজার থেকে।",
    },
  },
  {
    slug: "supervise",
    icon: "search",
    title: { en: "Supervise", bn: "তদারকি" },
    body: {
      en: "On-site measurement, structure checks and oversight of every cement and roof casting.",
      bn: "সাইটে মাপজোখ, কাঠামো যাচাই আর প্রতিটি সিমেন্ট ও ছাদ ঢালাইয়ের তদারকি।",
    },
  },
];
