"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Props = {
  children: ReactNode;
  /** "item" fades the element itself; "stagger" fades its children one after another. */
  mode?: "item" | "stagger";
  as?: ElementType;
  className?: string;
  id?: string;
  "aria-labelledby"?: string;
};

/**
 * Fades its content up as it scrolls into view (ui-ux-pro-max Scroll Reveal, Standard tier).
 * With `prefers-reduced-motion` nothing animates and the content simply renders in place.
 */
export function Reveal({ children, mode = "item", as, className, ...rest }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const Tag = (as ?? "div") as ElementType;

  useGSAP(
    () => {
      const el = root.current!;
      const targets = mode === "stagger" ? Array.from(el.children) : el;
      if (mode === "stagger" && targets instanceof Array && targets.length === 0) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(targets, {
          opacity: 0,
          y: 24,
          duration: 0.5,
          ease: "power2.out",
          stagger: mode === "stagger" ? 0.08 : 0,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });
      // Also tears down the ScrollTrigger the media query created.
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <Tag ref={root} className={className} {...rest}>
      {children}
    </Tag>
  );
}
