import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { getProducts, getProjects } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, projects] = await Promise.all([getProducts(), getProjects()]);

  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl.toString(), changeFrequency: "monthly", priority: 1 },
    { url: new URL("/products", siteUrl).toString(), changeFrequency: "daily", priority: 0.9 },
    { url: new URL("/projects", siteUrl).toString(), changeFrequency: "weekly", priority: 0.8 },
    { url: new URL("/about", siteUrl).toString(), changeFrequency: "monthly", priority: 0.5 },
    { url: new URL("/contact", siteUrl).toString(), changeFrequency: "monthly", priority: 0.5 },
    { url: new URL("/construction-cost-calculator", siteUrl).toString(), changeFrequency: "monthly", priority: 0.8 },
    { url: new URL("/bn/construction-cost-calculator", siteUrl).toString(), changeFrequency: "monthly", priority: 0.8 },
  ];

  for (const product of products) {
    pages.push({ url: new URL(`/products/${product.slug}`, siteUrl).toString(), changeFrequency: "weekly", priority: 0.6 });
  }
  for (const project of projects) {
    pages.push({ url: new URL(`/projects/${project.slug}`, siteUrl).toString(), changeFrequency: "monthly", priority: 0.6 });
  }

  return pages;
}
