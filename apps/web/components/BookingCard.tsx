"use client";

import { useId, useState, type FormEvent } from "react";
import { useCalBooking } from "@/lib/use-cal-booking";

const field =
  "min-h-14 w-full rounded-xl border border-cream/20 bg-cream/5 px-3.5 pt-6 pb-1.5 text-base text-cream [color-scheme:dark] focus:border-amber";
const label = "pointer-events-none absolute top-2 left-3.5 text-xs tracking-wider text-cream/70 uppercase";

const today = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

export function BookingCard() {
  const id = useId();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [message, setMessage] = useState("");
  const { openBooking } = useCalBooking();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (checkOut <= checkIn) return setMessage("Check-out needs to be after check-in.");
    // Hands over to the Cal.com popup. Until the booking link is set up, say so plainly.
    if (!openBooking()) setMessage("Online booking isn’t connected yet, so nothing was sent.");
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-cream/10 bg-glass p-5 text-left">
      <p className="text-lg leading-snug">
        <span className="font-semibold">Reserve the quiet,</span>{" "}
        <span className="text-cream/75">on the water’s edge.</span>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="relative">
          <label htmlFor={`${id}-in`} className={label}>Check in</label>
          <input id={`${id}-in`} type="date" required value={checkIn} className={field}
            onFocus={(e) => (e.currentTarget.min = today())}
            onChange={(e) => { setCheckIn(e.target.value); setMessage(""); }} />
        </div>
        <div className="relative">
          <label htmlFor={`${id}-out`} className={label}>Check out</label>
          <input id={`${id}-out`} type="date" required value={checkOut} className={field}
            onFocus={(e) => (e.currentTarget.min = checkIn || today())}
            onChange={(e) => { setCheckOut(e.target.value); setMessage(""); }} />
        </div>
        <div className="relative col-span-2">
          <label htmlFor={`${id}-guests`} className={label}>Guests</label>
          <select id={`${id}-guests`} defaultValue="2" className={field}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n} className="bg-ink">{n} {n === 1 ? "guest" : "guests"}</option>
            ))}
          </select>
        </div>
      </div>
      <button type="submit" data-cta="book-meeting" className="mt-3 min-h-12 w-full rounded-full bg-cream font-semibold text-ink transition-colors hover:bg-cream-bright">
        Check availability
      </button>
      <p role="status" className="mt-2 text-sm text-amber empty:mt-0">{message}</p>
    </form>
  );
}
