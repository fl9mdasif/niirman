import type { Product, Project } from "@niirman/shared";

// PLACEHOLDER DATA. Not real Niirman products, prices or projects.
// Replace with the database once the client supplies the catalogue.

export const products: Product[] = [
  {
    id: "placeholder-cement",
    slug: "placeholder-cement",
    category: "cement",
    name: "Placeholder Cement",
    brand: "Placeholder Brand",
    price: null,
    unit: "bag",
    minOrder: 1,
    deliveryArea: "Placeholder area",
    badge: "featured",
    image: { src: "/placeholder.svg", alt: "Placeholder product image" },
    featured: true,
    description: "Placeholder spec, 50 kg",
    gallery: [],
    specs: [],
  },
];

export const projects: Project[] = [
  {
    id: "placeholder-project",
    slug: "placeholder-project",
    name: "Placeholder Project",
    location: "Placeholder location",
    status: "ongoing",
    type: "residential",
    landKatha: null,
    floors: null,
    image: { src: "/placeholder.svg", alt: "Placeholder project image" },
    featured: true,
    description: "Placeholder project description.",
    gallery: [],
  },
];
