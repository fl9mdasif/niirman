"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { productCategories, type Product, type ProductCategory } from "@niirman/shared";
import { BuyNowModal } from "@/components/ui/BuyNowModal";
import { ProductCard } from "@/components/ui/ProductCard";
import { Reveal } from "./Reveal";

type Filter = ProductCategory | "all";

const categoryLabels: Record<ProductCategory, string> = {
  cement: "Cement",
  rod: "Rod",
  bricks: "Bricks",
  tiles: "Tiles",
  "sand-aggregate": "Sand & Aggregate",
  others: "Others",
};

/**
 * Filter chips + product grid + the Buy Now modal (agent.md §6.2). Reused by the homepage's
 * featured section (`MarketHighlight`, a subset with `viewAllHref="/products"`) and the full
 * `/products` catalogue page (every product, no `viewAllHref`).
 */
export function ProductGrid({ products, viewAllHref }: { products: Product[]; viewAllHref?: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [ordering, setOrdering] = useState<Product | null>(null);

  const shown = filter === "all" ? products : products.filter((p) => p.category === filter);
  const chips: Filter[] = ["all", ...productCategories];

  return (
    <>
      <Reveal mode="stagger" as="ul" className="mt-10 flex flex-wrap justify-center gap-2.5" aria-label="Filter by category">
        {chips.map((chip) => {
          const active = chip === filter;
          return (
            <li key={chip}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(chip)}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                  active
                    ? "border-amber bg-amber text-ink"
                    : "border-cream/20 text-cream/80 hover:border-amber/50 hover:text-cream"
                }`}
              >
                {chip === "all" ? "All" : categoryLabels[chip]}
              </button>
            </li>
          );
        })}
      </Reveal>

      {shown.length === 0 ? (
        <p className="font-body mt-12 text-center text-cream/70">Products will appear here once the catalogue is ready.</p>
      ) : (
        <Reveal mode="stagger" as="ul" className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {shown.map((product) => (
            <li key={product.id} className="flex">
              <ProductCard product={product} onBuy={setOrdering} />
            </li>
          ))}
        </Reveal>
      )}

      {viewAllHref && (
        <div className="mt-12 flex justify-center">
          <Link
            href={viewAllHref}
            className="group flex min-h-12 items-center gap-2 rounded-full bg-amber px-7 font-semibold text-ink transition-colors hover:bg-amber/90"
          >
            Explore the Market
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      )}

      {ordering && <BuyNowModal product={ordering} onClose={() => setOrdering(null)} />}
    </>
  );
}
