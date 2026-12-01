import { Quote, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { testimonials } from "@/content/testimonials";
import { formatNumber, pick } from "@/lib/localized";
import { Reveal } from "./Reveal";

/** Three client quotes; they swipe sideways on phones (agent.md §6.9). */
export function Testimonials() {
  const t = useTranslations("Testimonials");
  const locale = useLocale();

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal>
          <SectionHeading id="reviews-title" title={t("title")} subtitle={t("subtitle")} />
        </Reveal>

        <Reveal
          mode="stagger"
          as="ul"
          className="-mx-5 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0"
        >
          {testimonials.map((item) => (
            <li
              key={item.slug}
              className="flex w-[82vw] shrink-0 snap-start flex-col gap-4 rounded-3xl border border-cream/10 bg-glass p-6 md:w-auto"
            >
              <Quote aria-hidden="true" className="size-7 text-amber/70" strokeWidth={1.4} />
              <blockquote className="font-body flex-1 text-cream/85">{pick(item.quote, locale)}</blockquote>
              <div>
                <p className="flex items-center gap-1" aria-label={t("rating", { count: formatNumber(item.rating, locale) })}>
                  {Array.from({ length: item.rating }, (_, i) => (
                    <Star key={i} aria-hidden="true" className="size-4 fill-amber text-amber" strokeWidth={1.5} />
                  ))}
                </p>
                <p className="font-display mt-2 text-cream">{pick(item.name, locale)}</p>
                <p className="font-body text-sm text-cream/65">{pick(item.projectType, locale)}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
