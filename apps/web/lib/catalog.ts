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
