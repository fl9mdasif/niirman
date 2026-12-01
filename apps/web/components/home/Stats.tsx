"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale, useTranslations } from "next-intl";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { stats } from "@/content/stats";
import { formatNumber, pick } from "@/lib/localized";
import { Reveal } from "./Reveal";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Counts up once the number is half visible; shows the final figure when motion is reduced. */
function Counter({ value, suffix }: { value: number; suffix?: string }) {
  const locale = useLocale();
  const [shown, setShown] = useState(value);
  const root = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const counter = { n: 0 };
        setShown(0);
        gsap.to(counter, {
          n: value,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => setShown(Math.round(counter.n)),
          scrollTrigger: { trigger: root.current, start: "top 50%", once: true },
        });
      });
    },
    { scope: root, dependencies: [value] },
  );

  return (
    <span ref={root}>
      {formatNumber(shown, locale)}
      {suffix}
    </span>
  );
}

/** Four numbers about the company. The figures are placeholders (agent.md §6.7). */
export function Stats() {
  const t = useTranslations("Stats");
  const locale = useLocale();

  return (
    <section
      id="stats"
      aria-labelledby="stats-title"
      className="scroll-mt-20 border-y border-cream/10 bg-cream/4 py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal>
          <SectionHeading id="stats-title" title={t("title")} subtitle={t("subtitle")} />
        </Reveal>

        <Reveal mode="stagger" as="dl" className="mt-12 grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.slug}>
              <dt className="sr-only">{pick(stat.label, locale)}</dt>
              <dd>
                <p className="font-display text-4xl text-amber sm:text-5xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </p>
                <p aria-hidden="true" className="font-body mt-2 text-sm text-cream/80 sm:text-base">
                  {pick(stat.label, locale)}
                </p>
              </dd>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
