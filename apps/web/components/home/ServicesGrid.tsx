import { Box, DraftingCompass, HardHat, Plug, Ruler, Sofa } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { services, type Service } from "@/content/services";
import { pick } from "@/lib/localized";
import { Reveal } from "./Reveal";

const icons: Record<Service["icon"], typeof Box> = {
  drafting: DraftingCompass,
  box: Box,
  ruler: Ruler,
  "hard-hat": HardHat,
  sofa: Sofa,
  plug: Plug,
};

/** Six service cards in the ref-1 style: dark glass, thin accent border, a glowing line at the foot. */
export function ServicesGrid() {
  const t = useTranslations("Services");
  const locale = useLocale();

  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal>
          <SectionHeading id="services-title" title={t("title")} subtitle={t("subtitle")} />
        </Reveal>

        <Reveal mode="stagger" as="ul" className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = icons[service.icon];
            return (
              <li key={service.slug}>
                <a
                  href={`#${service.slug}`}
                  className="group relative flex h-full flex-col gap-3 overflow-hidden rounded-3xl border border-amber/25 bg-glass p-6 transition duration-200 ease-out hover:border-amber/60 motion-safe:hover:-translate-y-1"
                >
                  <Icon aria-hidden="true" className="size-7 text-amber" strokeWidth={1.4} />
                  <h3 className="font-display text-xl text-cream">{pick(service.name, locale)}</h3>
                  <p className="font-body text-sm text-cream/75">{pick(service.summary, locale)}</p>
                  {/* The glowing line with a dot, as in ref-1. */}
                  <span aria-hidden="true" className="mt-auto flex items-center gap-2 pt-4">
                    <span className="h-px flex-1 bg-linear-to-r from-amber/60 to-transparent transition-opacity duration-200 group-hover:from-amber" />
                    <span className="size-1.5 rounded-full bg-amber/70 transition-colors duration-200 group-hover:bg-amber" />
                  </span>
                </a>
              </li>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
