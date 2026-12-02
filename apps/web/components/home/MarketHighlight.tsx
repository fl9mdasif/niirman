import type { Product } from "@niirman/shared";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "./ProductGrid";
import { Reveal } from "./Reveal";

/**
 * The building materials market: the strongest section on the page (agent.md §6.2).
 * Shows the featured subset, with a "View all" link to the full /products catalogue.
 */
export function MarketHighlight({ products }: { products: Product[] }) {
  return (
    <section
      id="market"
      aria-labelledby="market-title"
      className="scroll-mt-20 bg-linear-to-b from-transparent via-cream/4 to-transparent py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal>
          <SectionHeading
            id="market-title"
            title="Building Materials Market"
            subtitle="Quality materials at the best price, delivered to your site"
          />
        </Reveal>
        <ProductGrid products={products} viewAllHref="/products" />
      </div>
    </section>
  );
}
