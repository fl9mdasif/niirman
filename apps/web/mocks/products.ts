import type { Product, ProductCategory } from "@niirman/shared";

// PLACEHOLDER DATA. Not real Niirman products, brands or prices.
// Prices stay null ("Price on request") until the client supplies a price list.

const placeholder = (category: ProductCategory, en: string, bn: string, unit: [string, string]): Product => ({
  id: `placeholder-${category}`,
  slug: `placeholder-${category}`,
  category,
  name: { en: `Placeholder ${en}`, bn: `নমুনা ${bn}` },
  brand: "Placeholder Brand",
  spec: { en: "Spec to be confirmed", bn: "স্পেক পরে জানানো হবে" },
  price: null,
  unit: { en: unit[0], bn: unit[1] },
  minOrder: 1,
  deliveryArea: { en: "Area to be confirmed", bn: "এলাকা পরে জানানো হবে" },
  badge: "featured",
  image: { src: "/placeholder.svg", alt: { en: `Placeholder image for ${en}`, bn: `${bn}-এর নমুনা ছবি` } },
  featured: true,
});

export const mockProducts: Product[] = [
  placeholder("cement", "Cement", "সিমেন্ট", ["bag", "ব্যাগ"]),
  placeholder("rod", "Rod", "রড", ["ton", "টন"]),
  placeholder("bricks", "Bricks", "ইট", ["piece", "পিস"]),
  placeholder("tiles", "Tiles", "টাইলস", ["box", "বক্স"]),
];
