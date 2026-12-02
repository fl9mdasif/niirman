"use client";

import { useState } from "react";
import { CalendarCheck, Mail, Phone, Star, UserRound } from "lucide-react";
import { company, expert } from "@/content/company";
import { useCalBooking } from "@/lib/use-cal-booking";

/**
 * The expert card plus the Cal.com "Schedule a Meeting" button (agent.md §6.8). Reused by
 * the homepage's `ConsultationBand` and the `/contact` page.
 */
export function ConsultationCard({ className = "" }: { className?: string }) {
  const { openBooking } = useCalBooking();
  const [message, setMessage] = useState("");

  return (
    <div className={`rounded-3xl border border-amber/25 bg-glass p-6 sm:p-8 ${className}`}>
      <div className="flex items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-full border border-cream/20 bg-cream/5">
          {/* No photo yet: a neutral mark rather than a stock face. */}
          <UserRound aria-hidden="true" className="size-8 text-cream/60" strokeWidth={1.3} />
        </span>
        <div>
          <p className="font-display text-xl text-cream">{expert.name}</p>
          <p className="font-body text-sm text-cream/70">Consultant (placeholder)</p>
        </div>
      </div>

      <p className="font-body mt-4 flex items-center gap-2 text-sm text-cream/80">
        <Star aria-hidden="true" className="size-4 fill-amber text-amber" strokeWidth={1.5} />
        {expert.rating} ({expert.reviewCount} reviews)
      </p>

      <ul className="mt-5 space-y-2.5">
        <li>
          <a href={`tel:${company.phone}`} className="font-body flex min-h-11 items-center gap-2.5 text-cream/85 hover:text-cream">
            <Phone aria-hidden="true" className="size-4 text-amber" strokeWidth={1.5} />
            {company.phoneDisplay}
          </a>
        </li>
        <li>
          <a href={`mailto:${company.email}`} className="font-body flex min-h-11 items-center gap-2.5 text-cream/85 hover:text-cream">
            <Mail aria-hidden="true" className="size-4 text-amber" strokeWidth={1.5} />
            {company.email}
          </a>
        </li>
      </ul>

      <button
        type="button"
        data-cta="book-meeting"
        onClick={async () => {
          if (!await openBooking()) setMessage("Online booking is unavailable right now. Please call us instead.");
        }}
        className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-amber font-semibold text-ink transition-colors hover:bg-amber/90"
      >
        <CalendarCheck aria-hidden="true" className="size-5" strokeWidth={1.6} />
        Schedule a Meeting
      </button>
      <p role="status" className="font-body mt-2 text-sm text-amber empty:mt-0">
        {message}
      </p>
    </div>
  );
}
