"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Pause, Play, Quote, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { testimonials, type Testimonial } from "@/content/testimonials";
import { formatNumber, pick } from "@/lib/localized";
import { Reveal } from "./Reveal";

/** Seconds each quote takes to cross; the whole loop scales with how many there are. */
const SECONDS_PER_CARD = 9;

function Card({ item, duplicate = false }: { item: Testimonial; duplicate?: boolean }) {
  const t = useTranslations("Testimonials");
  const locale = useLocale();

  return (
    <li
      // The second set only closes the loop, so screen readers hear each quote once.
      aria-hidden={duplicate || undefined}
      className="flex w-[82vw] max-w-sm shrink-0 flex-col gap-4 rounded-3xl border border-cream/10 bg-glass p-6 sm:w-[24rem]"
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
  );
}

/**
 * Client quotes drifting from right to left (agent.md §6.9).
 * The track holds the quotes twice, so the loop has no seam. It holds still on hover, on keyboard
 * focus, when the tab is hidden and from the button; under prefers-reduced-motion it never starts
 * and the quotes are scrolled by hand instead.
 */
export function Testimonials() {
  const t = useTranslations("Testimonials");
  const root = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  /** Read inside GSAP callbacks, where React state would be stale. */
  const pausedByUser = useRef(false);
  const [moving, setMoving] = useState(false);
  const [paused, setPaused] = useState(false);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        setMoving(true);
        // Two identical sets, so moving the track half its width lands where it started.
        tween.current = gsap.to(root.current!.querySelector("[data-track]"), {
          xPercent: -50,
          duration: testimonials.length * SECONDS_PER_CARD,
          ease: "none",
          repeat: -1,
        });

        const onVisibility = () => {
          if (document.hidden) tween.current?.pause();
          else if (!pausedByUser.current) tween.current?.play();
        };
        document.addEventListener("visibilitychange", onVisibility);

        return () => {
          document.removeEventListener("visibilitychange", onVisibility);
          tween.current = null;
          setMoving(false);
        };
      });
      return () => media.revert();
    },
    { scope: root },
  );

  /** Hover and focus hold the quotes still; the button is the lasting choice. */
  const hold = (still: boolean) => {
    if (!pausedByUser.current) tween.current?.[still ? "pause" : "play"]();
  };

  function togglePause() {
    const next = !paused;
    pausedByUser.current = next;
    setPaused(next);
    tween.current?.[next ? "pause" : "play"]();
  }

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal>
          <SectionHeading id="reviews-title" title={t("title")} subtitle={t("subtitle")} />
        </Reveal>

        {moving && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={togglePause}
              aria-pressed={paused}
              className="flex min-h-11 items-center gap-2 rounded-full border border-cream/25 px-4 text-sm text-cream/80 transition-colors hover:border-cream/50 hover:text-cream"
            >
              {paused ? (
                <Play aria-hidden="true" className="size-4" strokeWidth={1.6} />
              ) : (
                <Pause aria-hidden="true" className="size-4" strokeWidth={1.6} />
              )}
              {paused ? t("play") : t("pause")}
            </button>
          </div>
        )}
      </div>

      <div
        ref={root}
        className="mt-10 overflow-x-auto motion-safe:overflow-hidden"
        onMouseEnter={() => hold(true)}
        onMouseLeave={() => hold(false)}
        onFocusCapture={() => hold(true)}
        onBlurCapture={() => hold(false)}
      >
        <ul data-track className="flex w-max gap-5 px-5 md:px-9">
          {testimonials.map((item) => (
            <Card key={item.slug} item={item} />
          ))}
          {moving && testimonials.map((item) => <Card key={`${item.slug}-loop`} item={item} duplicate />)}
        </ul>
      </div>
    </section>
  );
}
