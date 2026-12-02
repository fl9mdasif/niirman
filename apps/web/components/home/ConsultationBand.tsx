import { Check } from "lucide-react";
import { ConsultationCard } from "@/components/ConsultationCard";
import { Reveal } from "./Reveal";

const bullets = [
  "We go through your land, budget and timeline.",
  "You get a clear idea of design options and cost.",
  "You leave with a written next step, free of charge.",
];

/** The consultation offer: the expert card plus what happens in the meeting (agent.md §6.8). */
export function ConsultationBand() {
  return (
    <section id="book" aria-labelledby="consultation-title" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 md:px-9 lg:grid-cols-2">
        <Reveal>
          <ConsultationCard />
        </Reveal>

        <Reveal mode="stagger">
          <h2 id="consultation-title" className="font-display text-3xl leading-snug text-balance text-cream sm:text-4xl">
            Sit down with us before you lay the first brick.
          </h2>
          <ul className="mt-6 space-y-3.5">
            {bullets.map((bullet) => (
              <li key={bullet} className="font-body flex gap-3 text-cream/85">
                <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber" strokeWidth={1.8} />
                {bullet}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
