import type { Product as DbProduct, Project as DbProject } from "@prisma/client";
import type { Product, Project } from "@niirman/shared";

// Prisma returns enum identifiers; the website expects the hyphenated strings.
const category = { cement: "cement", rod: "rod", bricks: "bricks", tiles: "tiles", sand_aggregate: "sand-aggregate", others: "others" } as const;
const badge = { featured: "featured", in_stock: "in-stock", limited: "limited" } as const;

/** Turns a Product row (flat …En / …Bn columns) into the shape the website uses. */
export function toProduct(row: DbProduct): Product {
  return {
    id: row.id,
    slug: row.slug,
    category: category[row.category],
    name: { en: row.nameEn, bn: row.nameBn },
    brand: row.brand,
    spec: { en: row.specEn, bn: row.specBn },
    price: row.price,
    unit: { en: row.unitEn, bn: row.unitBn },
    minOrder: row.minOrder,
    deliveryArea: { en: row.deliveryAreaEn, bn: row.deliveryAreaBn },
    badge: row.badge ? badge[row.badge] : null,
    image: { src: row.imageSrc, alt: { en: row.imageAltEn, bn: row.imageAltBn } },
    featured: row.featured,
  };
}

/** Turns a Project row into the shape the website uses. */
export function toProject(row: DbProject): Project {
  return {
    id: row.id,
    slug: row.slug,
    name: { en: row.nameEn, bn: row.nameBn },
    location: { en: row.locationEn, bn: row.locationBn },
    status: row.status,
    type: row.type,
    landKatha: row.landKatha,
    floors: row.floors,
    image: { src: row.imageSrc, alt: { en: row.imageAltEn, bn: row.imageAltBn } },
    featured: row.featured,
  };
}
