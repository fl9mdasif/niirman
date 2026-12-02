// PLACEHOLDER CONTACT DETAILS. Confirm every value with the client before launch.
export const company = {
  phone: "+8801700000000",
  phoneDisplay: "+880 17 0000 0000",
  email: "hello@niirman.com",
  address: "Chuadanga, Bangladesh (full address to be confirmed)",
  /** Left empty until the client supplies their profiles; the footer then hides the row. */
  social: [] as { label: string; href: string }[],
};

export type Expert = {
  name: string;
  photo: string | null;
  rating: number;
  reviewCount: number;
};

// PLACEHOLDER. Replace with the real consultant's name, photo and numbers.
export const expert: Expert = {
  name: "Consultant name to be confirmed",
  photo: null,
  rating: 5,
  reviewCount: 0,
};
