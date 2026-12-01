import { z } from "zod";
import { imageSchema, localizedTextSchema } from "./common";

export const productCategories = ["cement", "rod", "bricks", "tiles", "sand-aggregate", "others"] as const;
export const productCategorySchema = z.enum(productCategories);
export type ProductCategory = z.infer<typeof productCategorySchema>;

export const productBadges = ["featured", "in-stock", "limited"] as const;
export const productBadgeSchema = z.enum(productBadges);
export type ProductBadge = z.infer<typeof productBadgeSchema>;

/** A building material in the market (agent.md §6.2, ProductCard). */
export const productSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  category: productCategorySchema,
  name: localizedTextSchema,
  brand: z.string().min(1),
  /** Grade or spec line, for example "500W TMT Rod, 10mm". */
  spec: localizedTextSchema,
  /** Price in BDT per unit. null shows "Price on request". */
  price: z.number().positive().nullable(),
  /** Selling unit, for example "bag", "ton", "piece", "cft". */
  unit: localizedTextSchema,
  minOrder: z.number().positive(),
  deliveryArea: localizedTextSchema,
  badge: productBadgeSchema.nullable(),
  image: imageSchema,
  featured: z.boolean(),
});
export type Product = z.infer<typeof productSchema>;
