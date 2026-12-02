"use client";

import { useId, useState, type FormEvent } from "react";
import { bdPhoneSchema } from "@niirman/shared";
import { useCalBooking } from "@/lib/use-cal-booking";

const field =
  "min-h-12 w-full rounded-xl border border-cream/20 bg-cream/5 px-3.5 text-base text-cream placeholder:text-cream/50 [color-scheme:dark] focus:border-amber";
const label = "sr-only";

const projects = [
  "A new home",
  "A commercial building",
  "Interior work",
  "Building materials",
  "Something else",
];

/**
 * Consultation card on the first screen. It takes a name, a phone number and what the visitor
 * wants to build, then opens the Cal.com popup with those details already filled in.
 * The hero is English only, by decision, so these strings are not translated.
 */
export function BookingCard() {
  const id = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [project, setProject] = useState(projects[0]);
  const [message, setMessage] = useState("");
  const { openBooking } = useCalBooking();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!bdPhoneSchema.safeParse(phone).success) {
      return setMessage("Enter a valid Bangladesh mobile number, for example 01712345678.");
    }
    const opened = openBooking({ name, notes: `${project}. Phone: ${phone}` });
    // Until the booking link is set up, say so plainly rather than failing silently.
    if (!opened) setMessage("Online booking isn’t connected yet. Please call us instead.");
  }

  return (
    // 15 points more transparent than the shared --color-glass token (0.78 → 0.63),
    // only for this card — the hero's own look, not the site-wide glass style.
    <form onSubmit={submit} className="rounded-3xl border border-cream/10 bg-[rgb(20_34_38/0.63)] p-5 text-left">
      <p className="text-lg leading-snug">
        <span className="font-semibold">Tell us what you want to build,</span>{" "}
        <span className="text-cream/75">and we will sit down with you.</span>
      </p>
      <div className="mt-4 grid gap-2.5">
        <div className="relative">
          <label htmlFor={`${id}-name`} className={label}>Your name</label>
          <input
            id={`${id}-name`}
            required
            autoComplete="name"
            placeholder="Your name"
            value={name}
            className={field}
            onChange={(e) => {
              setName(e.target.value);
              setMessage("");
            }}
          />
        </div>
        <div className="relative">
          <label htmlFor={`${id}-phone`} className={label}>Phone</label>
          <input
            id={`${id}-phone`}
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder="Phone number"
            value={phone}
            className={field}
            onChange={(e) => {
              setPhone(e.target.value);
              setMessage("");
            }}
          />
        </div>
        <div className="relative">
          <label htmlFor={`${id}-project`} className={label}>What you want to build</label>
          <select
            id={`${id}-project`}
            value={project}
            className={field}
            onChange={(e) => setProject(e.target.value)}
          >
            {projects.map((option) => (
              <option key={option} value={option} className="bg-ink">
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
      <button
        type="submit"
        data-cta="book-meeting"
        className="mt-3 min-h-12 w-full rounded-full bg-cream font-semibold text-ink transition-colors hover:bg-cream-bright"
      >
        Schedule a Meeting
      </button>
      <p role="status" className="mt-2 text-sm text-amber empty:mt-0">{message}</p>
    </form>
  );
}
