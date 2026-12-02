import { Suspense } from "react";
import type { Metadata } from "next";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { ConsultationCard } from "@/components/ConsultationCard";
import { Header } from "@/components/Header";
import { PageHeader } from "@/components/PageHeader";
import { Footer } from "@/components/home/Footer";
import { ProductGrid } from "@/components/home/ProductGrid";
import { getProducts } from "@/lib/api";

export const metadata: Metadata = {
  title: "Building Materials Market | Niirman",
  description: "Quality materials at the best price, delivered to your site in Chuadanga.",
  alternates: { canonical: "/products" },
};

async function ProductsList() {
  const products = await getProducts();
  return products.length === 0 ? (
    <p className="font-body text-center text-cream/70">Products will appear here once the catalogue is ready.</p>
  ) : (
    <ProductGrid products={products} />
  );
}

export default function ProductsPage() {
  return (
    <>
      <Header />
      <main>
        <PageHeader
          crumb="Market"
          title="Building Materials Market"
          subtitle="Quality materials at the best price, delivered to your site."
        />

        <div className="mx-auto max-w-7xl px-5 pb-16 md:px-9 md:pb-24">
          <Suspense fallback={<CardGridSkeleton kind="product" count={8} label="Loading products" />}>
            <ProductsList />
          </Suspense>
        </div>

        <section className="border-t border-cream/10 py-16 md:py-20">
          <div className="mx-auto max-w-2xl px-5 md:px-9">
            <h2 className="font-display text-center text-2xl text-cream sm:text-3xl">Need a custom quote?</h2>
            <div className="mt-8">
              <ConsultationCard />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
