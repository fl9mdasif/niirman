"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { LOCALE_COOKIE } from "@/i18n/routing";

const options = [
  { locale: "en", label: "EN", name: "English" },
  { locale: "bn", label: "বাং", name: "বাংলা" },
] as const;

/** Saves the choice and loads the page again in that language. */
function applyLocale(locale: string) {
  document.cookie = `${LOCALE_COOKIE.name}=${locale}; path=/; max-age=${LOCALE_COOKIE.maxAge}; samesite=lax`;
  window.location.reload();
}

/**
 * Two-option language toggle for the header. The URL stays the same; the choice is kept in the
 * NEXT_LOCALE cookie. It reloads the page instead of navigating on the client: a client-side switch
 * swaps the root layout, and React would then try to remove hero nodes that GSAP has moved.
 */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const current = useLocale();
  const [pending, setPending] = useState(false);

  function choose(locale: string) {
    if (locale === current) return;
    setPending(true);
    applyLocale(locale);
  }

  return (
    <div
      role="group"
      aria-label="Language / ভাষা"
      aria-busy={pending}
      className={`flex h-11 items-center rounded-full border border-cream/25 p-1 text-sm ${className}`}
    >
      {options.map(({ locale, label, name }) => {
        const active = locale === current;
        return (
          <button
            key={locale}
            type="button"
            lang={locale}
            aria-pressed={active}
            aria-label={name}
            disabled={pending}
            onClick={() => choose(locale)}
            className={`h-full min-w-10 rounded-full px-2.5 font-semibold transition-colors duration-200 ${
              active ? "bg-amber text-ink" : "text-cream/80 hover:text-cream"
            } disabled:cursor-wait`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
