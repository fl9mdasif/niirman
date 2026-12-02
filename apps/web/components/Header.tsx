"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { scrollToTarget } from "@/lib/scroll";

/** Sections that only exist on the homepage; from anywhere else these become "/#id" links. */
const homeAnchors = [
  { id: "services", label: "Services" },
  { id: "process", label: "Process" },
  { id: "reviews", label: "Reviews" },
] as const;

/** Sections with their own page. */
const pages = [
  { href: "/products", label: "Market" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
] as const;

export function Header() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(!onHome);

  useEffect(() => {
    // Off the homepage the header starts solid (see useState above) and stays that way: there is
    // no hero photo behind it to fade from, and each navigation remounts this component fresh.
    if (!onHome) return;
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
  }, [onHome]);

  /** Home anchors scroll in place on the homepage; anywhere else the link just navigates to "/#id". */
  function goAnchor(event: MouseEvent, id: string) {
    if (!onHome) return;
    event.preventDefault();
    setOpen(false);
    scrollToTarget(id);
  }

  const anchorHref = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  const anchorClass = "flex min-h-11 items-center text-cream/85 transition-colors hover:text-cream";
  const pageClass = anchorClass;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid || open ? "bg-ink/90 backdrop-blur-md" : ""}`}>
      <nav aria-label="Main" className="flex items-center gap-6 px-5 py-4 md:px-9">
        <Link href="/" onClick={() => setOpen(false)} className="mr-auto flex min-h-11 items-center gap-2.5 text-xl font-medium">
          <svg viewBox="0 0 24 24" className="h-6 w-6 text-amber" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5.5 9.5V20h13V9.5" />
            <path d="M9.5 20v-6h5v6" />
          </svg>
          Niirman
        </Link>
        <ul className="hidden items-center gap-5 text-[0.92rem] lg:flex">
          <li>
            <Link href={pages[0].href} className={pageClass}>{pages[0].label}</Link>
          </li>
          <li><Link href="/construction-cost-calculator" aria-current={pathname?.includes("construction-cost-calculator") ? "page" : undefined} className={pageClass}>Cost Calculator</Link></li>
          <li>
            <a href={anchorHref(homeAnchors[0].id)} onClick={(e) => goAnchor(e, homeAnchors[0].id)} className={anchorClass}>
              {homeAnchors[0].label}
            </a>
          </li>
          <li>
            <Link href={pages[1].href} className={pageClass}>{pages[1].label}</Link>
          </li>
          <li>
            <a href={anchorHref(homeAnchors[1].id)} onClick={(e) => goAnchor(e, homeAnchors[1].id)} className={anchorClass}>
              {homeAnchors[1].label}
            </a>
          </li>
          <li>
            <Link href={pages[2].href} className={pageClass}>{pages[2].label}</Link>
          </li>
          <li>
            <a href={anchorHref(homeAnchors[2].id)} onClick={(e) => goAnchor(e, homeAnchors[2].id)} className={anchorClass}>
              {homeAnchors[2].label}
            </a>
          </li>
          <li>
            <Link href="/contact" className={pageClass}>Contact</Link>
          </li>
        </ul>
        <a
          href={anchorHref("book")}
          onClick={(e) => goAnchor(e, "book")}
          className="hidden min-h-11 items-center rounded-full bg-cream px-5 text-[0.95rem] font-semibold text-ink transition-colors hover:bg-cream-bright sm:flex"
        >
          Schedule a Meeting
        </a>
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 8h16M4 16h16"} />
          </svg>
        </button>
      </nav>
      <ul id="mobile-menu" hidden={!open} className="border-t border-cream/10 px-5 pb-4 lg:hidden">
        <li>
          <Link href={pages[0].href} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-lg">{pages[0].label}</Link>
        </li>
        <li><Link href="/construction-cost-calculator" onClick={() => setOpen(false)} aria-current={pathname?.includes("construction-cost-calculator") ? "page" : undefined} className="flex min-h-12 items-center text-lg">Cost Calculator</Link></li>
        <li>
          <a href={anchorHref(homeAnchors[0].id)} onClick={(e) => goAnchor(e, homeAnchors[0].id)} className="flex min-h-12 items-center text-lg">
            {homeAnchors[0].label}
          </a>
        </li>
        <li>
          <Link href={pages[1].href} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-lg">{pages[1].label}</Link>
        </li>
        <li>
          <a href={anchorHref(homeAnchors[1].id)} onClick={(e) => goAnchor(e, homeAnchors[1].id)} className="flex min-h-12 items-center text-lg">
            {homeAnchors[1].label}
          </a>
        </li>
        <li>
          <Link href={pages[2].href} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-lg">{pages[2].label}</Link>
        </li>
        <li>
          <a href={anchorHref(homeAnchors[2].id)} onClick={(e) => goAnchor(e, homeAnchors[2].id)} className="flex min-h-12 items-center text-lg">
            {homeAnchors[2].label}
          </a>
        </li>
        <li>
          <Link href="/contact" onClick={() => setOpen(false)} className="flex min-h-12 items-center text-lg">Contact</Link>
        </li>
        <li>
          <a href={anchorHref("book")} onClick={(e) => goAnchor(e, "book")} className="flex min-h-12 items-center text-lg">Schedule a Meeting</a>
        </li>
      </ul>
    </header>
  );
}
