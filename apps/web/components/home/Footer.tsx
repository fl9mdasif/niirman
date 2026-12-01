import { Mail, MapPin, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { company } from "@/content/company";
import { services } from "@/content/services";
import { pick } from "@/lib/localized";

const heading = "font-display text-sm tracking-widest text-cream uppercase";
const link = "font-body flex min-h-11 items-center text-sm text-cream/70 transition-colors hover:text-cream";

/** Site footer: about, links, contact and the language switch (agent.md §6.11). */
export function Footer() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Nav");
  const locale = useLocale();

  const quickLinks = [
    { id: "market", label: nav("market") },
    { id: "services", label: nav("services") },
    { id: "projects", label: nav("projects") },
    { id: "process", label: nav("process") },
    { id: "contact", label: nav("contact") },
  ];

  return (
    <footer className="border-t border-cream/10 bg-shade">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2 md:px-9 lg:grid-cols-4">
        <div className="space-y-3">
          <p className="font-display flex items-center gap-2.5 text-xl text-cream">
            <svg viewBox="0 0 24 24" className="size-6 text-amber" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 10.5 12 3l9 7.5" />
              <path d="M5.5 9.5V20h13V9.5" />
              <path d="M9.5 20v-6h5v6" />
            </svg>
            Niirman
          </p>
          <p className="font-body max-w-xs text-sm text-cream/70">{t("about")}</p>
        </div>

        <nav aria-label={t("quickLinks")}>
          <h2 className={heading}>{t("quickLinks")}</h2>
          <ul className="mt-3">
            {quickLinks.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className={link}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("services")}>
          <h2 className={heading}>{t("services")}</h2>
          <ul className="mt-3">
            {services.map((service) => (
              <li key={service.slug}>
                <a href={`#${service.slug}`} className={link}>
                  {pick(service.name, locale)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={heading}>{t("contact")}</h2>
          <ul className="mt-3 space-y-1">
            <li className="font-body flex gap-2.5 py-1.5 text-sm text-cream/70">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber" strokeWidth={1.5} />
              {pick(company.address, locale)}
            </li>
            <li>
              <a href={`tel:${company.phone}`} className={`${link} gap-2.5`}>
                <Phone aria-hidden="true" className="size-4 shrink-0 text-amber" strokeWidth={1.5} />
                {pick(company.phoneDisplay, locale)}
              </a>
            </li>
            <li>
              <a href={`mailto:${company.email}`} className={`${link} gap-2.5`}>
                <Mail aria-hidden="true" className="size-4 shrink-0 text-amber" strokeWidth={1.5} />
                {company.email}
              </a>
            </li>
          </ul>
          {company.social.length > 0 && (
            <ul className="mt-3 flex gap-4">
              {company.social.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={link}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-9">
          <p className="font-body text-sm text-cream/60">{t("rights", { year: 2026 })}</p>
          <div className="flex items-center gap-3">
            <span className="font-body text-sm text-cream/60">{t("language")}</span>
            <LanguageSwitch />
          </div>
        </div>
        {/* cream/55 keeps this above 4.5:1 on the footer's darker background. */}
        <p className="font-body px-5 pb-5 text-xs text-cream/55 md:px-9">{t("placeholderNote")}</p>
      </div>
    </footer>
  );
}
