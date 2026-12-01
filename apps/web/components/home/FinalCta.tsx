import { ArrowRight, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { company } from "@/content/company";
import { pick } from "@/lib/localized";
import { Reveal } from "./Reveal";

/** Closing call to action, with the script-style tagline set in italic serif (agent.md §6.10). */
export function FinalCta() {
  const t = useTranslations("FinalCta");
  const locale = useLocale();

  return (
    <section
      id="contact"
      aria-labelledby="final-cta-title"
      className="scroll-mt-20 border-t border-cream/10 bg-linear-to-b from-cream/4 to-transparent py-20 md:py-28"
    >
      <Reveal mode="stagger" className="mx-auto max-w-3xl px-5 text-center md:px-9">
        <h2 id="final-cta-title" className="font-display text-4xl leading-tight text-balance text-cream md:text-5xl">
          {t("title")}
        </h2>
        <p className="font-body mx-auto mt-4 max-w-xl text-lg text-pretty text-cream/80">{t("body")}</p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="#book"
            className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-amber px-7 font-semibold text-ink transition-colors hover:bg-amber/90 sm:w-auto"
          >
            {t("primary")}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </a>
          <a
            href={`tel:${company.phone}`}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-cream/30 px-7 font-medium text-cream transition-colors hover:border-cream/60 sm:w-auto"
          >
            <Phone aria-hidden="true" className="size-4 text-amber" strokeWidth={1.6} />
            {t("secondary")}
            <span className="sr-only">: {pick(company.phoneDisplay, locale)}</span>
          </a>
        </div>

        {/* Italic serif rather than a script face, which needs the client's approval first. */}
        <p className="font-display mt-10 text-xl text-amber/80 italic md:text-2xl">{t("tagline")}</p>
      </Reveal>
    </section>
  );
}
