import { cacheLife } from "next/cache";
import {
  loadFeaturedProducts,
  loadFeaturedProjects,
  loadProductBySlug,
  loadProducts,
  loadProjectBySlug,
  loadProjects,
} from "./catalog";

// Cached for 5 minutes (agent.md §7.2). With Cache Components this replaces `export const revalidate = 300`.
const FIVE_MINUTES = { stale: 300, revalidate: 300, expire: 3600 };

export async function getFeaturedProducts() {
  "use cache";
  cacheLife(FIVE_MINUTES);
  return loadFeaturedProducts(process.env.NEXT_PUBLIC_API_URL);
}

export async function getFeaturedProjects() {
  "use cache";
  cacheLife(FIVE_MINUTES);
  return loadFeaturedProjects(process.env.NEXT_PUBLIC_API_URL);
}

export async function getProducts() {
  "use cache";
  cacheLife(FIVE_MINUTES);
  return loadProducts(process.env.NEXT_PUBLIC_API_URL);
}

export async function getProjects() {
  "use cache";
  cacheLife(FIVE_MINUTES);
  return loadProjects(process.env.NEXT_PUBLIC_API_URL);
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife(FIVE_MINUTES);
  return loadProductBySlug(slug, process.env.NEXT_PUBLIC_API_URL);
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheLife(FIVE_MINUTES);
  return loadProjectBySlug(slug, process.env.NEXT_PUBLIC_API_URL);
}
