import { Router } from "express";
import { products, projects } from "../data/placeholders";

/** `?featured=true` keeps only featured items; anything else returns the full list. */
const featuredOnly = (query: unknown) => query === "true";

export const catalog = Router();

catalog.get("/products", (req, res) => {
  res.json(featuredOnly(req.query.featured) ? products.filter((p) => p.featured) : products);
});

catalog.get("/projects", (req, res) => {
  res.json(featuredOnly(req.query.featured) ? projects.filter((p) => p.featured) : projects);
});
