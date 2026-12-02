import Link from "next/link";
import { Inbox, Package, Megaphone } from "lucide-react";
import type { Product, Project } from "@niirman/shared";
import { adminApi, AdminApiError } from "@/lib/admin-api";

// Always fetches fresh from apps/api (cache: "no-store") — not meant to be instant-navigable.
export const instant = false;

async function safeList<T>(path: string): Promise<{ items: T[]; error: string | null }> {
  try {
    return { items: await adminApi<T[]>(path), error: null };
  } catch (error) {
    return { items: [], error: error instanceof AdminApiError ? error.message : "Could not load this data" };
  }
}

export default async function AdminOverviewPage() {
  const [products, projects, leads] = await Promise.all([
    safeList<Product>("/admin/products"),
    safeList<Project>("/admin/projects"),
    safeList<{ id: string }>("/admin/leads"),
  ]);

  const cards = [
    { label: "Products", href: "/admin/products", icon: Package, ...products },
    { label: "Projects", href: "/admin/projects", icon: Megaphone, ...projects },
    { label: "Order leads", href: "/admin/leads", icon: Inbox, ...leads },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl text-cream">Overview</h1>
      <p className="mt-1.5 text-sm text-cream/70">What&apos;s in the database right now.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, href, icon: Icon, items, error }) => (
          <Link
            key={label}
            href={href}
            className="rounded-2xl border border-cream/10 bg-glass p-5 transition-colors hover:border-amber/40"
          >
            <Icon aria-hidden="true" className="size-5 text-amber" strokeWidth={1.8} />
            <p className="mt-3 font-display text-3xl text-cream">{error ? "—" : items.length}</p>
            <p className="mt-1 text-sm text-cream/70">{label}</p>
            {error && <p className="mt-2 text-xs text-amber">{error}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
