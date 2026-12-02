import { cacheLife, cacheTag } from "next/cache";
import {
  loadFeaturedProducts,
  loadFeaturedProjects,
  loadProductBySlug,
  loadProducts,
  loadProjectBySlug,
  loadProjects,
} from "./catalog";

// Cached for 5 minutes (agent.md §7.2). With Cache Components this replaces `export const revalidate = 300`.
// The admin dashboard calls revalidateTag("products" | "projects") after every change, so edits show up
// straight away instead of waiting out the window.
const FIVE_MINUTES = { stale: 300, revalidate: 300, expire: 3600 };

/** An empty list means the API is down (or there is nothing yet): never pin that for 5 minutes. */
function lifeFor(result: unknown) {
  if (Array.isArray(result) && result.length === 0) cacheLife("seconds");
  else cacheLife(FIVE_MINUTES);
}

export async function getFeaturedProducts() {
  "use cache";
  cacheTag("products");
  const result = await loadFeaturedProducts(process.env.NEXT_PUBLIC_API_URL);
  lifeFor(result);
  return result;
}

export async function getFeaturedProjects() {
  "use cache";
  cacheTag("projects");
  const result = await loadFeaturedProjects(process.env.NEXT_PUBLIC_API_URL);
  lifeFor(result);
  return result;
}

export async function getProducts() {
  "use cache";
  cacheTag("products");
  const result = await loadProducts(process.env.NEXT_PUBLIC_API_URL);
  lifeFor(result);
  return result;
}

export async function getProjects() {
  "use cache";
  cacheTag("projects");
  const result = await loadProjects(process.env.NEXT_PUBLIC_API_URL);
  lifeFor(result);
  return result;
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheTag("products");
  const result = await loadProductBySlug(slug, process.env.NEXT_PUBLIC_API_URL);
  if (result) cacheLife(FIVE_MINUTES);
  else cacheLife("seconds");
  return result;
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheTag("projects");
  const result = await loadProjectBySlug(slug, process.env.NEXT_PUBLIC_API_URL);
  if (result) cacheLife(FIVE_MINUTES);
  else cacheLife("seconds");
  return result;
}
