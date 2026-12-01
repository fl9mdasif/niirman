import { describe, expect, it, vi } from "vitest";
import { productSchema, projectSchema } from "@niirman/shared";
import { mockProducts } from "@/mocks/products";
import { mockProjects } from "@/mocks/projects";
import { loadFeaturedProducts, loadFeaturedProjects } from "./catalog";

const json = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status });

describe("mock data", () => {
  it("matches the shared schemas", () => {
    for (const product of mockProducts) expect(productSchema.safeParse(product).success).toBe(true);
    for (const project of mockProjects) expect(projectSchema.safeParse(project).success).toBe(true);
  });

  it("is clearly marked as placeholder", () => {
    for (const item of [...mockProducts, ...mockProjects]) expect(item.name.en).toMatch(/^Placeholder/);
  });
});

describe("loadFeaturedProducts", () => {
  it("returns the mock data when no API URL is set", async () => {
    const fetcher = vi.fn();
    expect(await loadFeaturedProducts(undefined, fetcher)).toBe(mockProducts);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("asks the API for featured products", async () => {
    const fetcher = vi.fn(json(mockProducts));
    expect(await loadFeaturedProducts("http://api.test", fetcher)).toEqual(mockProducts);
    expect(fetcher).toHaveBeenCalledWith("http://api.test/products?featured=true");
  });

  it("returns [] when the API is down", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetcher = vi.fn(async () => {
      throw new Error("connection refused");
    });
    expect(await loadFeaturedProducts("http://api.test", fetcher)).toEqual([]);
  });

  it("returns [] for an error status or data that does not match the schema", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await loadFeaturedProducts("http://api.test", json({}, 500))).toEqual([]);
    expect(await loadFeaturedProducts("http://api.test", json([{ id: 1 }]))).toEqual([]);
  });
});

describe("loadFeaturedProjects", () => {
  it("asks the API for featured projects", async () => {
    const fetcher = vi.fn(json(mockProjects));
    expect(await loadFeaturedProjects("http://api.test", fetcher)).toEqual(mockProjects);
    expect(fetcher).toHaveBeenCalledWith("http://api.test/projects?featured=true");
  });
});
