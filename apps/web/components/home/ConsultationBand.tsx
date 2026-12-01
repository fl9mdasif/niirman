"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalendarCheck, Check, Mail, Phone, Star, UserRound } from "lucide-react";
import { company, expert } from "@/content/company";
import { formatNumber, pick } from "@/lib/localized";
import { useCalBooking } from "@/lib/use-cal-booking";
import { Reveal } from "./Reveal";

/** Expert card plus what happens in the meeting, with the Cal.com popup (agent.md §6.8). */
export function ConsultationBand() {
  const t = useTranslations("Consultation");
  const locale = useLocale();
  const { openBooking } = useCalBooking();
  const [message, setMessage] = useState("");

  return (
    <section id="book" aria-labelledby="consultation-title" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 md:px-9 lg:grid-cols-2">
        <Reveal className="rounded-3xl border border-amber/25 bg-glass p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-full border border-cream/20 bg-cream/5">
              {/* No photo yet: a neutral mark rather than a stock face. */}
              <UserRound aria-hidden="true" className="size-8 text-cream/60" strokeWidth={1.3} />
            </span>
            <div>
              <p className="font-display text-xl text-cream">{pick(expert.name, locale)}</p>
              <p className="font-body text-sm text-cream/70">{t("expertRole")}</p>
            </div>
          </div>

          <p className="font-body mt-4 flex items-center gap-2 text-sm text-cream/80">
            <Star aria-hidden="true" className="size-4 fill-amber text-amber" strokeWidth={1.5} />
            {t("reviews", {
              rating: formatNumber(expert.rating, locale),
              count: formatNumber(expert.reviewCount, locale),
            })}
          </p>

          <ul className="mt-5 space-y-2.5">
            <li>
              <a href={`tel:${company.phone}`} className="font-body flex min-h-11 items-center gap-2.5 text-cream/85 hover:text-cream">
                <Phone aria-hidden="true" className="size-4 text-amber" strokeWidth={1.5} />
                {pick(company.phoneDisplay, locale)}
              </a>
            </li>
            <li>
              <a href={`mailto:${company.email}`} className="font-body flex min-h-11 items-center gap-2.5 text-cream/85 hover:text-cream">
                <Mail aria-hidden="true" className="size-4 text-amber" strokeWidth={1.5} />
                {company.email}
              </a>
            </li>
          </ul>

          <button
            type="button"
            data-cta="book-meeting"
            onClick={() => {
              if (!openBooking()) setMessage(t("notConnected"));
            }}
            className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-amber font-semibold text-ink transition-colors hover:bg-amber/90"
          >
            <CalendarCheck aria-hidden="true" className="size-5" strokeWidth={1.6} />
            {t("cta")}
          </button>
          <p role="status" className="font-body mt-2 text-sm text-amber empty:mt-0">
            {message}
          </p>
        </Reveal>

        <Reveal mode="stagger">
          <h2 id="consultation-title" className="font-display text-3xl leading-snug text-balance text-cream sm:text-4xl">
            {t("heading")}
          </h2>
          <ul className="mt-6 space-y-3.5">
            {(["one", "two", "three"] as const).map((key) => (
              <li key={key} className="font-body flex gap-3 text-cream/85">
                <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber" strokeWidth={1.8} />
                {t(`bullets.${key}`)}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
