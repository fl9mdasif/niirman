import type { Product, ProductCategory } from "@niirman/shared";

// PLACEHOLDER DATA. Not real Niirman products, brands or prices.
// Prices stay null ("Price on request") until the client supplies a price list.

const placeholder = (category: ProductCategory, name: string, unit: string): Product => ({
  id: `placeholder-${category}`,
  slug: `placeholder-${category}`,
  category,
  name: `Placeholder ${name}`,
  brand: "Placeholder Brand",
  price: null,
  unit,
  minOrder: 1,
  deliveryArea: "Area to be confirmed",
  badge: "featured",
  image: { src: "/placeholder.svg", alt: `Placeholder image for ${name}` },
  featured: true,
  description: "Spec to be confirmed.",
  gallery: [],
  specs: [],
});

export const mockProducts: Product[] = [
  placeholder("cement", "Cement", "bag"),
  placeholder("rod", "Rod", "ton"),
  placeholder("bricks", "Bricks", "piece"),
  placeholder("tiles", "Tiles", "box"),
];
