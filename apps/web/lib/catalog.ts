import { z } from "zod";
import { productSchema, projectSchema, type Product, type Project } from "@niirman/shared";
import { sanitizeHtml } from "./sanitize";

type Fetch = (url: string) => Promise<Response>;

/** Descriptions are admin-written HTML; clean them here so the cards can render them as-is. */
const cleanDescription = <T>(item: T): T =>
  typeof (item as { description?: unknown }).description === "string"
    ? { ...item, description: sanitizeHtml((item as { description: string }).description) }
    : item;

/**
 * Loads a list straight from the database-backed API. Only real, admin-entered rows are ever
 * shown — no mock/placeholder data. Returns [] when there's no API URL configured, the request
 * fails, or the data doesn't match the schema, so the section that uses it hides itself instead
 * of showing a broken grid.
 */
async function loadList<T>(path: string, schema: z.ZodType<T>, apiUrl: string | undefined, fetcher: Fetch): Promise<T[]> {
  if (!apiUrl) {
    console.error(`Could not load ${path}: NEXT_PUBLIC_API_URL is not configured`);
    return [];
  }
  try {
    const response = await fetcher(new URL(path, apiUrl).toString());
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return z.array(schema).parse(await response.json()).map(cleanDescription);
  } catch (error) {
    console.error(`Could not load ${path}:`, error);
    return [];
  }
}

export const loadFeaturedProducts = (apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Product[]> =>
  loadList("/products?featured=true", productSchema, apiUrl, fetcher);

export const loadFeaturedProjects = (apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Project[]> =>
  loadList("/projects?featured=true", projectSchema, apiUrl, fetcher);

/** Every product, for the /products catalogue page (not just the homepage's featured subset). */
export const loadProducts = (apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Product[]> =>
  loadList("/products", productSchema, apiUrl, fetcher);

/** Every project, for the /projects portfolio page. */
export const loadProjects = (apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Project[]> =>
  loadList("/projects", projectSchema, apiUrl, fetcher);

/**
 * One product/project by slug, for its own page. Returns null when there is no match (or no API
 * URL configured), so the page can call notFound() instead of showing a broken layout.
 */
async function loadOne<T extends { slug: string }>(
  path: string,
  schema: z.ZodType<T>,
  apiUrl: string | undefined,
  fetcher: Fetch,
): Promise<T | null> {
  if (!apiUrl) {
    console.error(`Could not load ${path}: NEXT_PUBLIC_API_URL is not configured`);
    return null;
  }
  try {
    const response = await fetcher(new URL(path, apiUrl).toString());
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return cleanDescription(schema.parse(await response.json()));
  } catch (error) {
    console.error(`Could not load ${path}:`, error);
    return null;
  }
}

export const loadProductBySlug = (slug: string, apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Product | null> =>
  loadOne(`/products/${slug}`, productSchema, apiUrl, fetcher);

export const loadProjectBySlug = (slug: string, apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Project | null> =>
  loadOne(`/projects/${slug}`, projectSchema, apiUrl, fetcher);
