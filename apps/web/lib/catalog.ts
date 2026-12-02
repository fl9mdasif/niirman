import { z } from "zod";
import { productSchema, projectSchema, type Product, type Project } from "@niirman/shared";
import { mockProducts } from "@/mocks/products";
import { mockProjects } from "@/mocks/projects";

type Fetch = (url: string) => Promise<Response>;

/**
 * Loads a list from the API, or the mock data when no API URL is set.
 * Returns [] when the request fails or the data does not match the schema,
 * so the section that uses it can hide itself instead of showing a broken grid.
 */
async function loadList<T>(
  path: string,
  schema: z.ZodType<T>,
  mock: T[],
  apiUrl: string | undefined,
  fetcher: Fetch,
): Promise<T[]> {
  if (!apiUrl) return mock;
  try {
    const response = await fetcher(new URL(path, apiUrl).toString());
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return z.array(schema).parse(await response.json());
  } catch (error) {
    console.error(`Could not load ${path}:`, error);
    return [];
  }
}

export const loadFeaturedProducts = (apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Product[]> =>
  loadList("/products?featured=true", productSchema, mockProducts, apiUrl, fetcher);

export const loadFeaturedProjects = (apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Project[]> =>
  loadList("/projects?featured=true", projectSchema, mockProjects, apiUrl, fetcher);

/** Every product, for the /products catalogue page (not just the homepage's featured subset). */
export const loadProducts = (apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Product[]> =>
  loadList("/products", productSchema, mockProducts, apiUrl, fetcher);

/** Every project, for the /projects portfolio page. */
export const loadProjects = (apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Project[]> =>
  loadList("/projects", projectSchema, mockProjects, apiUrl, fetcher);

/**
 * One product/project by slug, for its own page. Returns null when there is no match,
 * so the page can call notFound() instead of showing a broken layout.
 */
async function loadOne<T extends { slug: string }>(
  path: string,
  schema: z.ZodType<T>,
  mock: T[],
  slug: string,
  apiUrl: string | undefined,
  fetcher: Fetch,
): Promise<T | null> {
  if (!apiUrl) return mock.find((item) => item.slug === slug) ?? null;
  try {
    const response = await fetcher(new URL(path, apiUrl).toString());
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return schema.parse(await response.json());
  } catch (error) {
    console.error(`Could not load ${path}:`, error);
    return null;
  }
}

export const loadProductBySlug = (slug: string, apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Product | null> =>
  loadOne(`/products/${slug}`, productSchema, mockProducts, slug, apiUrl, fetcher);

export const loadProjectBySlug = (slug: string, apiUrl: string | undefined, fetcher: Fetch = fetch): Promise<Project | null> =>
  loadOne(`/projects/${slug}`, projectSchema, mockProjects, slug, apiUrl, fetcher);
