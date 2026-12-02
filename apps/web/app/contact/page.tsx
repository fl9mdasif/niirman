import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ConsultationCard } from "@/components/ConsultationCard";
import { ContactForm } from "@/components/ContactForm";
import { Header } from "@/components/Header";
import { PageHeader } from "@/components/PageHeader";
import { Footer } from "@/components/home/Footer";
import { company } from "@/content/company";

export const metadata: Metadata = {
  title: "Contact Us | Niirman",
  description: "Call, message us, or book a time to sit down with Niirman in Chuadanga.",
  alternates: { canonical: "/contact" },
};

const row = "font-body flex items-start gap-3 text-cream/85";
const rowLabel = "block text-xs tracking-wide text-cream/60 uppercase";

export default function ContactPage() {
  return (
    <>
      <Header />
      <main>
        <PageHeader crumb="Contact" title="Contact Us" subtitle="Call, message us, or book a time to sit down." />

        <div className="mx-auto max-w-6xl px-5 pb-16 md:px-9 md:pb-24">
          <div className="grid gap-10 lg:grid-cols-2">
            <ConsultationCard />

            <div className="rounded-3xl border border-cream/10 bg-glass p-6 sm:p-8">
              <h2 className="font-display text-xl text-cream">Reach us directly</h2>
              <ul className="mt-5 space-y-4">
                {company.offices.map((office) => (
                  <li key={office.label} className={row}>
                    <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber" strokeWidth={1.5} />
                    <span>
                      <span className={rowLabel}>{office.label}</span>
                      {office.address}
                    </span>
                  </li>
                ))}
                <li className={row}>
                  <Phone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber" strokeWidth={1.5} />
                  <span>
                    <span className={rowLabel}>Phone</span>
                    <a href={`tel:${company.phone}`} className="transition-colors hover:text-cream">
                      {company.phoneDisplay}
                    </a>
                  </span>
                </li>
                <li className={row}>
                  <Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber" strokeWidth={1.5} />
                  <span>
                    <span className={rowLabel}>Email</span>
                    <a href={`mailto:${company.email}`} className="transition-colors hover:text-cream">
                      {company.email}
                    </a>
                  </span>
                </li>
                <li className={row}>
                  <Clock aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber" strokeWidth={1.5} />
                  <span>
                    <span className={rowLabel}>Office hours</span>
                    {company.officeHours.map((item) => (
                      <span key={item.days} className="block">
                        {item.days}: {item.hours}
                      </span>
                    ))}
                  </span>
                </li>
              </ul>

              <a
                href={`https://wa.me/${company.phone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-cream/25 text-sm font-medium text-cream transition-colors hover:border-cream/50"
              >
                Message on WhatsApp
              </a>

              <p className="font-body mt-5 text-xs text-cream/55">Address and phone are placeholders until confirmed.</p>
            </div>
          </div>

          <div className="mt-16 max-w-xl">
            <h2 className="font-display text-2xl text-cream sm:text-3xl">Send us a message</h2>
            <p className="font-body mt-2 text-cream/75">Tell us what&apos;s on your mind. We will get back to you by phone.</p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
