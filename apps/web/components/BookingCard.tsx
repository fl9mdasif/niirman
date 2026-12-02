"use client";

import { useState } from "react";
import { useCalBooking } from "@/lib/use-cal-booking";

/**
 * Consultation card on the first screen: a line of text and one button that opens the Cal.com
 * popup, where the visitor gives their name and number. No form here on purpose.
 * The hero is English only, by decision, so these strings are not translated.
 */
export function BookingCard() {
  const [message, setMessage] = useState("");
  const { openBooking } = useCalBooking();

  async function book() {
    setMessage("");
    if (!(await openBooking())) setMessage("Online booking is unavailable right now. Please call us instead.");
  }

  return (
    // 15 points more transparent than the shared --color-glass token (0.78 → 0.63),
    // only for this card — the hero's own look, not the site-wide glass style.
    <div className="rounded-3xl border border-cream/10 bg-[rgb(20_34_38/0.63)] p-5 text-left">
      <p className="text-lg leading-snug">
        <span className="font-semibold">Tell us what you want to build,</span>{" "}
        <span className="text-cream/75">and we will sit down with you.</span>
      </p>
      <button
        type="button"
        data-cta="book-meeting"
        onClick={book}
        className="mt-4 min-h-12 w-full rounded-full bg-cream font-semibold text-ink transition-colors hover:bg-cream-bright"
      >
        Schedule a Meeting
      </button>
      <p role="status" className="mt-2 text-sm text-amber empty:mt-0">{message}</p>
    </div>
  );
}
