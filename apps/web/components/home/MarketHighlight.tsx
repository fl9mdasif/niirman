"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { productCategories, type Product, type ProductCategory } from "@niirman/shared";
import { BuyNowModal } from "@/components/ui/BuyNowModal";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "./Reveal";

type Filter = ProductCategory | "all";

/**
 * The building materials market: the strongest section on the page (agent.md §6.2).
 * The chips filter the cards in the browser; each chip also links to its category page.
 */
export function MarketHighlight({ products }: { products: Product[] }) {
  const t = useTranslations("Market");
  const [filter, setFilter] = useState<Filter>("all");
  const [ordering, setOrdering] = useState<Product | null>(null);

  const shown = filter === "all" ? products : products.filter((p) => p.category === filter);
  const chips: Filter[] = ["all", ...productCategories];

  return (
    <section
      id="market"
      aria-labelledby="market-title"
      className="scroll-mt-20 bg-linear-to-b from-transparent via-cream/4 to-transparent py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal>
          <SectionHeading id="market-title" title={t("title")} subtitle={t("subtitle")} />
        </Reveal>

        <Reveal mode="stagger" as="ul" className="mt-10 flex flex-wrap justify-center gap-2.5" aria-label={t("filterLabel")}>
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
                  {chip === "all" ? t("all") : t(`category.${chip}`)}
                </button>
              </li>
            );
          })}
        </Reveal>

        {shown.length === 0 ? (
          <p className="font-body mt-12 text-center text-cream/70">{t("empty")}</p>
        ) : (
          <Reveal mode="stagger" as="ul" className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {shown.map((product) => (
              <li key={product.id} className="flex">
                <div className="flex w-full">
                  <ProductCard product={product} onBuy={setOrdering} />
                </div>
              </li>
            ))}
          </Reveal>
        )}

        <div className="mt-12 flex justify-center">
          <a
            href="#market"
            className="group flex min-h-12 items-center gap-2 rounded-full bg-amber px-7 font-semibold text-ink transition-colors hover:bg-amber/90"
          >
            {t("explore")}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </a>
        </div>
      </div>

      {ordering && <BuyNowModal product={ordering} onClose={() => setOrdering(null)} />}
    </section>
  );
}
