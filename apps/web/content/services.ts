import type { LocalizedText } from "@niirman/shared";

export type Service = {
  slug: string;
  /** A lucide icon name, resolved in ServicesGrid. */
  icon: "drafting" | "box" | "ruler" | "hard-hat" | "sofa" | "plug";
  name: LocalizedText;
  summary: LocalizedText;
};

/** The six services from agent.md §6.4. Summaries are ours to reword; the list comes from the client. */
export const services: Service[] = [
  {
    slug: "architectural-design",
    icon: "drafting",
    name: { en: "Architectural Design", bn: "আর্কিটেকচারাল ডিজাইন" },
    summary: { en: "Plans that fit your land, light and family", bn: "আপনার জমি, আলো আর পরিবারের উপযোগী নকশা" },
  },
  {
    slug: "3d-visualization",
    icon: "box",
    name: { en: "3D Visualization", bn: "থ্রিডি ভিজ্যুয়ালাইজেশন" },
    summary: { en: "See the finished building before it is built", bn: "নির্মাণের আগেই দেখে নিন তৈরি ভবন" },
  },
  {
    slug: "structural-design",
    icon: "ruler",
    name: { en: "Structural Design", bn: "স্ট্রাকচারাল ডিজাইন" },
    summary: { en: "Safe, economical structures, properly calculated", bn: "নিরাপদ ও সাশ্রয়ী কাঠামো, সঠিক হিসাবে" },
  },
  {
    slug: "construction-supervision",
    icon: "hard-hat",
    name: { en: "Construction Supervision", bn: "নির্মাণ তদারকি" },
    summary: { en: "On-site measurement, structure checks and casting oversight", bn: "সাইটে মাপজোখ, কাঠামো যাচাই ও ঢালাই তদারকি" },
  },
  {
    slug: "interior-design",
    icon: "sofa",
    name: { en: "Interior Design", bn: "ইন্টেরিয়র ডিজাইন" },
    summary: { en: "Rooms finished to live in, not just to look at", bn: "দেখার জন্য নয়, থাকার মতো করে সাজানো ঘর" },
  },
  {
    slug: "electrical-plumbing",
    icon: "plug",
    name: { en: "Electrical & Plumbing", bn: "ইলেকট্রিক্যাল ও প্লাম্বিং" },
    summary: { en: "Wiring and pipework planned with the drawings", bn: "নকশার সাথেই পরিকল্পিত তার ও পাইপলাইন" },
  },
];
