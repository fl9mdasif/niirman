import type { Product } from "@niirman/shared";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { ProductsManager } from "./ProductsManager";

// Always fetches fresh from apps/api (cache: "no-store") — not meant to be instant-navigable.
export const instant = false;

export default async function AdminProductsPage() {
  let products: Product[] = [];
  let error: string | null = null;
  try {
    products = await adminApi<Product[]>("/admin/products");
  } catch (e) {
    error = e instanceof AdminApiError ? e.message : "Could not load products";
  }

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl text-cream">Products</h1>
      <p className="mt-1.5 text-sm text-cream/70">The building materials shown in the homepage market section.</p>
      {error ? (
        <p role="alert" className="mt-6 rounded-xl border border-amber/30 bg-amber/10 p-4 text-sm text-amber">
          {error}
        </p>
      ) : (
        <ProductsManager initialProducts={products} />
      )}
    </div>
  );
}
