import type { Metadata } from "next";
import { Clock } from "lucide-react";
import { Header } from "@/components/Header";
import { PageHeader } from "@/components/PageHeader";
import { ConsultationBand } from "@/components/home/ConsultationBand";
import { Footer } from "@/components/home/Footer";
import { Process } from "@/components/home/Process";
import { Stats } from "@/components/home/Stats";
import { Testimonials } from "@/components/home/Testimonials";
import { TrustStrip } from "@/components/home/TrustStrip";
import { company } from "@/content/company";

export const metadata: Metadata = {
  title: "About Niirman | Design, construction and building materials",
  description: "Design, construction and building materials, from Chuadanga.",
  alternates: { canonical: "/about" },
};

const why = [
  {
    title: "One team, start to finish",
    body: "Design, structural engineering, construction supervision and interiors stay under one roof, so nothing is lost between handoffs.",
  },
  {
    title: "Materials you can see",
    body: "The same building-materials market we sell from is open to you — see the brand and spec before you commit to a delivery.",
  },
  {
    title: "Supervised, not just built",
    body: "A site visit checks measurements, structure and casting before work moves to the next stage.",
  },
  {
    title: "Designed around your plot",
    body: "Plans start from your land's size, light and direction, not a template.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <PageHeader
          crumb="About"
          title="About Niirman"
          subtitle="Design, construction and building materials, from Chuadanga."
        />

        <section className="mx-auto max-w-4xl px-5 pb-16 md:px-9">
          <h2 className="font-display text-2xl text-cream sm:text-3xl">How we work</h2>
          <p className="font-body mt-4 text-cream/80">
            Niirman brings architectural design, structural engineering, construction supervision and a building
            materials market together, so a family building a home in Chuadanga does not have to deal with separate
            contractors for each part.
          </p>
          <p className="font-body mt-4 text-cream/80">
            From the first sketch to the day the keys are handed over, one team stays responsible for the plan, the
            site and the materials that go into it.
          </p>

          <p className="font-body mt-6 flex items-start gap-2.5 text-sm text-cream/75">
            <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber" strokeWidth={1.5} />
            <span>
              <span className="mr-1.5 font-medium text-cream">Office hours:</span>
              {company.officeHours.map((item, i) => (
                <span key={item.days}>
                  {i > 0 && " · "}
                  {item.days}: {item.hours}
                </span>
              ))}
            </span>
          </p>
        </section>

        <TrustStrip />

        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-9">
            <h2 className="font-display text-center text-2xl text-cream sm:text-3xl md:text-[2.5rem]">
              What sets us apart
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2">
              {why.map((item) => (
                <li key={item.title} className="rounded-3xl border border-cream/10 bg-glass p-6">
                  <h3 className="font-display text-lg text-cream">{item.title}</h3>
                  <p className="font-body mt-2 text-sm text-cream/75">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Process />
        <Stats />
        <Testimonials />
        <ConsultationBand />
      </main>
      <Footer />
    </>
  );
}
