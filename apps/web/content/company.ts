import type { LocalizedText } from "@niirman/shared";

// PLACEHOLDER CONTACT DETAILS. Confirm every value with the client before launch.
export const company = {
  phone: "+8801700000000",
  phoneDisplay: { en: "+880 17 0000 0000", bn: "+৮৮০ ১৭ ০০০০ ০০০০" } satisfies LocalizedText,
  email: "hello@niirman.com",
  address: {
    en: "Chuadanga, Bangladesh (full address to be confirmed)",
    bn: "চুয়াডাঙ্গা, বাংলাদেশ (পূর্ণ ঠিকানা পরে নিশ্চিত হবে)",
  } satisfies LocalizedText,
  /** Left empty until the client supplies their profiles; the footer then hides the row. */
  social: [] as { label: string; href: string }[],
};

export type Expert = {
  name: LocalizedText;
  photo: string | null;
  rating: number;
  reviewCount: number;
};

// PLACEHOLDER. Replace with the real consultant's name, photo and numbers.
export const expert: Expert = {
  name: { en: "Consultant name to be confirmed", bn: "পরামর্শকের নাম পরে নিশ্চিত হবে" },
  photo: null,
  rating: 5,
  reviewCount: 0,
};
