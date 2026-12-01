"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useTranslations } from "next-intl";
import { scrollToTarget } from "@/lib/scroll";
import { LanguageSwitch } from "./LanguageSwitch";

/** Each id is a section on the homepage. */
const linkIds = ["market", "services", "projects", "process", "reviews"] as const;

export function Header() {
  const t = useTranslations("Nav");
  const book = useTranslations("Consultation");
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const links = linkIds.map((id) => ({ id, label: t(id) }));

  useEffect(() => {
    const update = () => {
      const tour = document.querySelector("[data-tour]");
      setSolid(!!tour && tour.getBoundingClientRect().bottom < window.innerHeight - 8);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  function go(event: MouseEvent, id: string) {
    event.preventDefault();
    setOpen(false);
    // Every nav target is a section below the hero, so no tour chapter is involved.
    scrollToTarget(id);
  }

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid || open ? "bg-ink/90 backdrop-blur-md" : ""}`}>
      <nav aria-label={t("menu")} className="flex items-center gap-6 px-5 py-4 md:px-9">
        <a href="#top" onClick={(e) => go(e, "top")} className="mr-auto flex min-h-11 items-center gap-2.5 text-xl font-medium">
          <svg viewBox="0 0 24 24" className="h-6 w-6 text-amber" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5.5 9.5V20h13V9.5" />
            <path d="M9.5 20v-6h5v6" />
          </svg>
          Niirman
        </a>
        <ul className="hidden items-center gap-8 text-[0.95rem] lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} onClick={(e) => go(e, l.id)} className="flex min-h-11 items-center text-cream/85 transition-colors hover:text-cream">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <LanguageSwitch className="-mx-2 sm:mx-0" />
        <a href="#book" onClick={(e) => go(e, "book")} className="hidden min-h-11 items-center rounded-full bg-cream px-5 text-[0.95rem] font-semibold text-ink transition-colors hover:bg-cream-bright sm:flex">
          {book("cta")}
        </a>
        <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 lg:hidden"
          aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t("closeMenu") : t("openMenu")} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 8h16M4 16h16"} />
          </svg>
        </button>
      </nav>
      <ul id="mobile-menu" hidden={!open} className="border-t border-cream/10 px-5 pb-4 lg:hidden">
        {[...links, { id: "book", label: book("cta") }].map((l) => (
          <li key={l.id}>
            <a href={`#${l.id}`} onClick={(e) => go(e, l.id)} className="flex min-h-12 items-center text-lg">{l.label}</a>
          </li>
        ))}
      </ul>
    </header>
  );
}
