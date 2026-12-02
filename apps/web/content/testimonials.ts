export type Testimonial = {
  slug: string;
  quote: string;
  name: string;
  projectType: string;
  rating: number;
};

// PLACEHOLDER QUOTES. Nothing here was said by a real client; replace before launch.
export const testimonials: Testimonial[] = [
  {
    slug: "placeholder-1",
    quote: "Placeholder quote about the design work, to be replaced with a real client's words.",
    name: "Client name (placeholder)",
    projectType: "Residential",
    rating: 5,
  },
  {
    slug: "placeholder-2",
    quote: "Placeholder quote about supervision on site, to be replaced with a real client's words.",
    name: "Client name (placeholder)",
    projectType: "Commercial",
    rating: 5,
  },
  {
    slug: "placeholder-3",
    quote: "Placeholder quote about materials and delivery, to be replaced with a real client's words.",
    name: "Client name (placeholder)",
    projectType: "Interior",
    rating: 5,
  },
];
