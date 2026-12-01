import type { Product, Project } from "@niirman/shared";

// PLACEHOLDER DATA. Not real Niirman products, prices or projects.
// Replace with the database once the client supplies the catalogue.

export const products: Product[] = [
  {
    id: "placeholder-cement",
    slug: "placeholder-cement",
    category: "cement",
    name: { en: "Placeholder Cement", bn: "নমুনা সিমেন্ট" },
    brand: "Placeholder Brand",
    spec: { en: "Placeholder spec, 50 kg", bn: "নমুনা স্পেক, ৫০ কেজি" },
    price: null,
    unit: { en: "bag", bn: "ব্যাগ" },
    minOrder: 1,
    deliveryArea: { en: "Placeholder area", bn: "নমুনা এলাকা" },
    badge: "featured",
    image: { src: "/placeholder.jpg", alt: { en: "Placeholder product image", bn: "নমুনা পণ্যের ছবি" } },
    featured: true,
  },
];

export const projects: Project[] = [
  {
    id: "placeholder-project",
    slug: "placeholder-project",
    name: { en: "Placeholder Project", bn: "নমুনা প্রকল্প" },
    location: { en: "Placeholder location", bn: "নমুনা অবস্থান" },
    status: "ongoing",
    type: "residential",
    landKatha: null,
    floors: null,
    image: { src: "/placeholder.jpg", alt: { en: "Placeholder project image", bn: "নমুনা প্রকল্পের ছবি" } },
    featured: true,
  },
];
