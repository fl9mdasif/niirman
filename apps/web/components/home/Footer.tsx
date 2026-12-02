import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { company } from "@/content/company";
import { services } from "@/content/services";

const heading = "font-display text-sm tracking-widest text-cream uppercase";
const link = "font-body flex min-h-11 items-center text-sm text-cream/70 transition-colors hover:text-cream";

// Pages get a real href; sections that only live on the homepage get "/#id" (a same-document
// scroll when already home, a normal navigation followed by the browser's own hash scroll otherwise).
const quickLinks = [
  { href: "/products", label: "Market" },
  { href: "/construction-cost-calculator", label: "Cost Calculator" },
  { href: "/#services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/#process", label: "Process" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Site footer: about, links and contact (agent.md §6.11). */
export function Footer() {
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
          <p className="font-body max-w-xs text-sm text-cream/70">Design, construction and building materials, from Chuadanga.</p>
        </div>

        <nav aria-label="Quick links">
          <h2 className={heading}>Quick links</h2>
          <ul className="mt-3">
            {quickLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Services">
          <h2 className={heading}>Services</h2>
          <ul className="mt-3">
            {services.map((service) => (
              <li key={service.slug}>
                <Link href={`/#${service.slug}`} className={link}>
                  {service.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={heading}>Contact</h2>
          <ul className="mt-3 space-y-3">
            {company.offices.map((office) => (
              <li key={office.label} className="font-body flex gap-2.5 text-sm text-cream/70">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber" strokeWidth={1.5} />
                <span>
                  <span className="block text-xs tracking-wide text-cream/55 uppercase">{office.label}</span>
                  {office.address}
                </span>
              </li>
            ))}
            {/* Plain rows, same shape as the office rows above — the min-h-11 "link" style padded
                these two out to 44px and made the gaps around them look uneven. */}
            <li className="font-body flex items-center gap-2.5 text-sm text-cream/70">
              <Phone aria-hidden="true" className="size-4 shrink-0 text-amber" strokeWidth={1.5} />
              <a href={`tel:${company.phone}`} className="transition-colors hover:text-cream">
                {company.phoneDisplay}
              </a>
            </li>
            <li className="font-body flex items-center gap-2.5 text-sm text-cream/70">
              <Mail aria-hidden="true" className="size-4 shrink-0 text-amber" strokeWidth={1.5} />
              <a href={`mailto:${company.email}`} className="transition-colors hover:text-cream">
                {company.email}
              </a>
            </li>
            <li className="font-body flex gap-2.5 text-sm text-cream/70">
              <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber" strokeWidth={1.5} />
              <span>
                <span className="block text-xs tracking-wide text-cream/55 uppercase">Office hours</span>
                {company.officeHours.map((row) => (
                  <span key={row.days} className="block">
                    {row.days}: {row.hours}
                  </span>
                ))}
              </span>
            </li>
          </ul>
          {company.social.length > 0 && (
            <ul className="mt-1 flex gap-4">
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
          <p className="font-body text-sm text-cream/60">© 2026 Niirman. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
