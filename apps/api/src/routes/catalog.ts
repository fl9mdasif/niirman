import { Router } from "express";
import { db } from "../db";
import { products as placeholderProducts, projects as placeholderProjects } from "../data/placeholders";
import { toProduct, toProject } from "../data/map";

/** `?featured=true` keeps only featured items; anything else returns the full list. */
const featuredOnly = (query: unknown) => query === "true";

export const catalog = Router();

catalog.get("/products", async (req, res, next) => {
  try {
    const onlyFeatured = featuredOnly(req.query.featured);
    if (db) {
      const rows = await db.product.findMany({
        where: onlyFeatured ? { featured: true } : undefined,
        orderBy: { createdAt: "desc" },
      });
      res.json(rows.map(toProduct));
      return;
    }
    res.json(onlyFeatured ? placeholderProducts.filter((p) => p.featured) : placeholderProducts);
  } catch (error) {
    next(error);
  }
});

catalog.get("/projects", async (req, res, next) => {
  try {
    const onlyFeatured = featuredOnly(req.query.featured);
    if (db) {
      const rows = await db.project.findMany({
        where: onlyFeatured ? { featured: true } : undefined,
        orderBy: { createdAt: "desc" },
      });
      res.json(rows.map(toProject));
      return;
    }
    res.json(onlyFeatured ? placeholderProjects.filter((p) => p.featured) : placeholderProjects);
  } catch (error) {
    next(error);
  }
});
