"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Package, Ruler, Truck } from "lucide-react";
import type { Product } from "@niirman/shared";
import { formatNumber, formatTaka, pick } from "@/lib/localized";

const meta = "flex items-center gap-1.5 text-xs text-cream/70";

/** One building material, as a card in the market grid (agent.md §6.2). */
export function ProductCard({ product, onBuy }: { product: Product; onBuy: (product: Product) => void }) {
  const t = useTranslations("Market");
  const locale = useLocale();
  const unit = pick(product.unit, locale);

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-3xl border border-cream/10 bg-glass transition duration-200 ease-out hover:border-amber/50 hover:shadow-[0_12px_32px_-12px_rgba(232,163,61,0.35)] motion-safe:hover:-translate-y-1">
      <div className="relative aspect-4/3 overflow-hidden bg-shade">
        <Image
          src={product.image.src}
          alt={pick(product.image.alt, locale)}
          fill
          // The placeholder is our own SVG; the optimizer refuses SVG by default.
          unoptimized={product.image.src.endsWith(".svg")}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-amber backdrop-blur-sm">
            {t(`badge.${product.badge}`)}
          </span>
        )}
        <span className="absolute top-3 right-3 rounded-full bg-ink/85 px-3 py-1 text-xs text-cream/85 backdrop-blur-sm">
          {product.brand}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-xl leading-snug text-cream">{pick(product.name, locale)}</h3>
          <p className="font-body mt-1 text-sm text-cream/70">{pick(product.spec, locale)}</p>
        </div>

        <p className="font-body text-lg font-semibold text-amber">
          {product.price === null ? (
            t("priceOnRequest")
          ) : (
            <>
              {formatTaka(product.price, locale)}{" "}
              <span className="text-sm font-normal text-cream/70">{t("perUnit", { unit })}</span>
            </>
          )}
        </p>

        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          <li className={meta}>
            <Ruler aria-hidden="true" className="size-3.5 text-amber/80" strokeWidth={1.5} />
            {unit}
          </li>
          <li className={meta}>
            <Package aria-hidden="true" className="size-3.5 text-amber/80" strokeWidth={1.5} />
            {t("minOrder", { count: formatNumber(product.minOrder, locale), unit })}
          </li>
          <li className={meta}>
            <Truck aria-hidden="true" className="size-3.5 text-amber/80" strokeWidth={1.5} />
            {pick(product.deliveryArea, locale)}
          </li>
        </ul>

        <div className="mt-auto flex gap-3 pt-2">
          <a
            href={`#product-${product.slug}`}
            className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-cream/25 px-4 text-sm font-medium text-cream transition-colors hover:border-cream/50"
          >
            {t("viewDetails")}
          </a>
          <button
            type="button"
            data-cta="buy-now"
            onClick={() => onBuy(product)}
            className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-amber px-4 text-sm font-semibold text-ink transition-colors hover:bg-amber/90"
          >
            {t("buyNow")}
          </button>
        </div>
      </div>
    </article>
  );
}
