import { db } from "../db";
import { products, projects } from "./placeholders";

// Puts the placeholder products and projects into the database, so there is something to
// start from. Run once with `pnpm --filter api db:seed`, then edit or add real rows in
// Prisma Studio. Upserts on `slug`, so running it again does no harm.

// The website's enums use hyphens; the database enums use underscores.
const dbEnum = (value: string) => value.replace(/-/g, "_");

async function main() {
  if (!db) throw new Error("No DATABASE_URL set, so there is no database to seed.");

  for (const p of products) {
    const data = {
      slug: p.slug,
      category: dbEnum(p.category) as never,
      nameEn: p.name.en,
      nameBn: p.name.bn,
      brand: p.brand,
      specEn: p.spec.en,
      specBn: p.spec.bn,
      price: p.price,
      unitEn: p.unit.en,
      unitBn: p.unit.bn,
      minOrder: p.minOrder,
      deliveryAreaEn: p.deliveryArea.en,
      deliveryAreaBn: p.deliveryArea.bn,
      badge: (p.badge ? dbEnum(p.badge) : null) as never,
      imageSrc: p.image.src,
      imageAltEn: p.image.alt.en,
      imageAltBn: p.image.alt.bn,
      featured: p.featured,
    };
    await db.product.upsert({ where: { slug: p.slug }, create: data, update: data });
  }

  for (const p of projects) {
    const data = {
      slug: p.slug,
      nameEn: p.name.en,
      nameBn: p.name.bn,
      locationEn: p.location.en,
      locationBn: p.location.bn,
      status: p.status,
      type: p.type,
      landKatha: p.landKatha,
      floors: p.floors,
      imageSrc: p.image.src,
      imageAltEn: p.image.alt.en,
      imageAltBn: p.image.alt.bn,
      featured: p.featured,
    };
    await db.project.upsert({ where: { slug: p.slug }, create: data, update: data });
  }

  console.info(`Seeded ${products.length} products and ${projects.length} projects.`);
}

main()
  .then(() => db?.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await db?.$disconnect();
    process.exit(1);
  });
