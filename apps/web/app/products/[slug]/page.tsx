import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Package, Ruler, Truck } from "lucide-react";
import { BuyNowButton } from "@/components/products/BuyNowButton";
import { Header } from "@/components/Header";
import { PageHeader } from "@/components/PageHeader";
import { Footer } from "@/components/home/Footer";
import { Gallery } from "@/components/ui/Gallery";
import { SpecTable } from "@/components/ui/SpecTable";
import { formatNumber, formatTaka } from "@/lib/localized";
import { getProductBySlug, getProducts } from "@/lib/api";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: `${product.name} | Niirman`,
    description: product.description.replace(/<[^>]+>/g, "").slice(0, 160),
    alternates: { canonical: `/products/${slug}` },
  };
}

const meta = "flex items-center gap-1.5 text-sm text-cream/75";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <>
      <Header />
      <main>
        <PageHeader crumb={product.name} title={product.name} />

        <div className="mx-auto max-w-5xl px-5 pb-16 md:px-9 md:pb-24">
          <Link
            href="/products"
            className="font-body mb-8 flex min-h-11 w-fit items-center gap-2 text-sm text-amber hover:text-amber/80"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            All products
          </Link>

          <div className="grid gap-10 lg:grid-cols-2">
            <Gallery images={[product.image, ...product.gallery]} />

            <div>
              <p className="font-body text-sm text-cream/70">{product.brand}</p>
              <p className="font-body mt-3 text-lg font-semibold text-amber">
                {product.price === null ? (
                  "Price on request"
                ) : (
                  <>
                    {formatTaka(product.price)} <span className="text-sm font-normal text-cream/70">per {product.unit}</span>
                  </>
                )}
              </p>

              <div
                className="font-body prose-sm mt-4 text-cream/80 [&_a]:text-amber [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                // Sanitized in apps/web/lib/catalog.ts, before this ever reaches the page.
                dangerouslySetInnerHTML={{ __html: product.description }}
              />

              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                <li className={meta}>
                  <Ruler aria-hidden="true" className="size-4 text-amber/80" strokeWidth={1.5} />
                  {product.unit}
                </li>
                <li className={meta}>
                  <Package aria-hidden="true" className="size-4 text-amber/80" strokeWidth={1.5} />
                  Min {formatNumber(product.minOrder)} {product.unit}
                </li>
                <li className={meta}>
                  <Truck aria-hidden="true" className="size-4 text-amber/80" strokeWidth={1.5} />
                  {product.deliveryArea}
                </li>
              </ul>

              <div className="mt-8">
                <BuyNowButton product={product} />
              </div>
            </div>
          </div>

          <div className="mt-14 max-w-xl">
            <SpecTable specs={product.specs} title="Specifications" />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
