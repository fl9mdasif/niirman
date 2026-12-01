import { BookingCard } from "./BookingCard";

/**
 * Text and consultation card on the first screen of the tour.
 * The pictures are a 3D visualization, not a finished Niirman project, and the copy says so.
 * The hero is English only, by decision, so these strings are not translated.
 */
export function HeroIntro() {
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-8 px-5 pb-20 md:px-9 lg:pb-10">
        <div data-headline className="relative w-full max-w-xl pl-5 md:w-auto md:pl-6">
          <span
            aria-hidden="true"
            className="absolute top-1 left-0 h-[calc(100%-0.5rem)] w-[2px] bg-gradient-to-b from-amber via-amber/70 to-transparent"
          />
          <h1 className="text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.05] font-light tracking-tight">
            Designed here.<br />Built <em className="font-normal text-amber">to last.</em>
          </h1>
          <p className="mt-3 text-base text-cream/85">
            A 3D visualization of what we build — architectural design, construction and materials, from Chuadanga.
          </p>
          {/* Phones have no room for the consultation card, so they get a direct way to it. */}
          <a href="#book" className="pointer-events-auto mt-5 flex min-h-12 items-center justify-center rounded-full bg-cream px-6 font-semibold text-ink md:hidden">
            Schedule a Meeting
          </a>
        </div>
        {/* On phones and very short screens the card lives in the consultation section instead. */}
        <div data-card className="pointer-events-auto hidden w-[20rem] shrink-0 md:[@media(min-height:480px)]:block lg:w-[23rem]">
          <BookingCard />
        </div>
      </div>
    </>
  );
}
