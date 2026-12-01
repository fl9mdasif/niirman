import { z } from "zod";
import { productBadges, productCategories, projectStatuses, projectTypes } from "@niirman/shared";

// The admin forms submit flat fields that match the Prisma columns one-to-one (…En/…Bn, not
// nested {en, bn} objects): simpler for a plain HTML form, and this is the one place that needs it.

export const productInputSchema = z.object({
  slug: z.string().trim().min(1).regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only"),
  category: z.enum(productCategories),
  nameEn: z.string().trim().min(1),
  nameBn: z.string().trim().min(1),
  brand: z.string().trim().min(1),
  specEn: z.string().trim().min(1),
  specBn: z.string().trim().min(1),
  price: z.number().positive().nullable(),
  unitEn: z.string().trim().min(1),
  unitBn: z.string().trim().min(1),
  minOrder: z.number().positive(),
  deliveryAreaEn: z.string().trim().min(1),
  deliveryAreaBn: z.string().trim().min(1),
  badge: z.enum(productBadges).nullable(),
  imageSrc: z.string().trim().min(1),
  imageAltEn: z.string().trim().min(1),
  imageAltBn: z.string().trim().min(1),
  featured: z.boolean(),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const projectInputSchema = z.object({
  slug: z.string().trim().min(1).regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only"),
  nameEn: z.string().trim().min(1),
  nameBn: z.string().trim().min(1),
  locationEn: z.string().trim().min(1),
  locationBn: z.string().trim().min(1),
  status: z.enum(projectStatuses),
  type: z.enum(projectTypes),
  landKatha: z.number().positive().nullable(),
  floors: z.number().int().positive().nullable(),
  imageSrc: z.string().trim().min(1),
  imageAltEn: z.string().trim().min(1),
  imageAltBn: z.string().trim().min(1),
  featured: z.boolean(),
});
export type ProjectInput = z.infer<typeof projectInputSchema>;

/** The hyphenated strings @niirman/shared uses (e.g. "sand-aggregate") vs the DB enum's underscores. */
export const toDbEnum = (value: string) => value.replace(/-/g, "_");
