import { describe, expect, it, vi } from "vitest";
import type { Product, Project } from "@niirman/shared";
import { loadFeaturedProducts, loadFeaturedProjects } from "./catalog";

const json = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status });

const sampleProducts: Product[] = [
  {
    id: "p1",
    slug: "sample-cement",
    category: "cement",
    name: "Sample Cement",
    brand: "Sample Brand",
    price: null,
    unit: "bag",
    minOrder: 1,
    deliveryArea: "Sample area",
    badge: "featured",
    image: { src: "/placeholder.svg", alt: "Sample product image" },
    featured: true,
    description: "Sample spec",
    gallery: [],
    specs: [],
  },
];

const sampleProjects: Project[] = [
  {
    id: "pr1",
    slug: "sample-project",
    name: "Sample Project",
    location: "Sample location",
    status: "ongoing",
    type: "residential",
    landKatha: null,
    floors: null,
    image: { src: "/placeholder.svg", alt: "Sample project image" },
    featured: true,
    description: "Sample description",
    gallery: [],
    imageAspect: "16:9",
  },
];

describe("loadFeaturedProducts", () => {
  it("returns [] when no API URL is set, instead of mock/placeholder data", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetcher = vi.fn();
    expect(await loadFeaturedProducts(undefined, fetcher)).toEqual([]);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("asks the API for featured products", async () => {
    const fetcher = vi.fn(json(sampleProducts));
    expect(await loadFeaturedProducts("http://api.test", fetcher)).toEqual(sampleProducts);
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
  it("returns [] when no API URL is set, instead of mock/placeholder data", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetcher = vi.fn();
    expect(await loadFeaturedProjects(undefined, fetcher)).toEqual([]);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("asks the API for featured projects", async () => {
    const fetcher = vi.fn(json(sampleProjects));
    expect(await loadFeaturedProjects("http://api.test", fetcher)).toEqual(sampleProjects);
    expect(fetcher).toHaveBeenCalledWith("http://api.test/projects?featured=true");
  });
});
