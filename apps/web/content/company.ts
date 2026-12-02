export const company = {
  phone: "+8801718072117",
  phoneDisplay: "+880 1718-072117",
  email: "hello@niirman.com",
  offices: [
    { label: "Main Office", address: "Road 20, House 57, Rupnagar R/A, Mirpur, Dhaka 1216, Bangladesh" },
    { label: "Branch Office", address: "Alifuddin Road, Alamdanga, Chuadanga, Bangladesh" },
  ],
  officeHours: [
    { days: "Saturday – Thursday", hours: "8AM – 9PM" },
    { days: "Friday", hours: "3PM – 9PM" },
  ],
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
