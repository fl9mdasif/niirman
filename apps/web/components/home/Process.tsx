import { ClipboardList, Hammer, PencilRuler, SearchCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { steps, type Step } from "@/content/process";
import { formatNumber, pick } from "@/lib/localized";
import { Reveal } from "./Reveal";

const icons: Record<Step["icon"], typeof Hammer> = {
  pencil: PencilRuler,
  clipboard: ClipboardList,
  hammer: Hammer,
  search: SearchCheck,
};

/** Design → Plan → Build → Supervise, joined by a thin line on desktop (agent.md §6.6). */
export function Process() {
  const t = useTranslations("Process");
  const locale = useLocale();

  return (
    <section id="process" aria-labelledby="process-title" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal>
          <SectionHeading id="process-title" title={t("title")} subtitle={t("subtitle")} />
        </Reveal>

        <Reveal mode="stagger" as="ol" className="relative mt-12 grid gap-8 md:grid-cols-4 md:gap-6">
          {/* The connecting line: vertical on phones, horizontal from md up. */}
          <span
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-6 w-px bg-linear-to-b from-amber/50 via-amber/25 to-transparent md:top-6 md:right-6 md:bottom-auto md:left-6 md:h-px md:w-auto md:bg-linear-to-r"
          />
          {steps.map((step, index) => {
            const Icon = icons[step.icon];
            return (
              <li key={step.slug} className="relative flex gap-4 md:flex-col md:gap-3">
                <span className="relative grid size-12 shrink-0 place-items-center rounded-full border border-amber/40 bg-ink">
                  <Icon aria-hidden="true" className="size-5 text-amber" strokeWidth={1.5} />
                </span>
                <div>
                  <p className="font-body text-xs tracking-widest text-amber/80 uppercase">
                    {formatNumber(index + 1, locale)}
                  </p>
                  <h3 className="font-display mt-1 text-xl text-cream">{pick(step.title, locale)}</h3>
                  <p className="font-body mt-1.5 text-sm text-cream/75">{pick(step.body, locale)}</p>
                </div>
              </li>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
