import type { LocalizedText } from "@niirman/shared";

export type Testimonial = {
  slug: string;
  quote: LocalizedText;
  name: LocalizedText;
  projectType: LocalizedText;
  rating: number;
};

// PLACEHOLDER QUOTES. Nothing here was said by a real client; replace before launch.
export const testimonials: Testimonial[] = [
  {
    slug: "placeholder-1",
    quote: {
      en: "Placeholder quote about the design work, to be replaced with a real client's words.",
      bn: "ডিজাইনের কাজ নিয়ে নমুনা মন্তব্য, পরে আসল গ্রাহকের কথা বসবে।",
    },
    name: { en: "Client name (placeholder)", bn: "গ্রাহকের নাম (নমুনা)" },
    projectType: { en: "Residential", bn: "আবাসিক" },
    rating: 5,
  },
  {
    slug: "placeholder-2",
    quote: {
      en: "Placeholder quote about supervision on site, to be replaced with a real client's words.",
      bn: "সাইট তদারকি নিয়ে নমুনা মন্তব্য, পরে আসল গ্রাহকের কথা বসবে।",
    },
    name: { en: "Client name (placeholder)", bn: "গ্রাহকের নাম (নমুনা)" },
    projectType: { en: "Commercial", bn: "বাণিজ্যিক" },
    rating: 5,
  },
  {
    slug: "placeholder-3",
    quote: {
      en: "Placeholder quote about materials and delivery, to be replaced with a real client's words.",
      bn: "সামগ্রী আর ডেলিভারি নিয়ে নমুনা মন্তব্য, পরে আসল গ্রাহকের কথা বসবে।",
    },
    name: { en: "Client name (placeholder)", bn: "গ্রাহকের নাম (নমুনা)" },
    projectType: { en: "Interior", bn: "ইন্টেরিয়র" },
    rating: 5,
  },
];
