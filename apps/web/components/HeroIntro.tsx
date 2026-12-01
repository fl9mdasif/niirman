import { BookingCard } from "./BookingCard";

/** Text and booking card on the first screen of the tour. */
export function HeroIntro() {
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-8 px-5 pb-20 md:px-9 lg:pb-10">
        <div data-headline className="w-full max-w-xl md:w-auto">
          <h1 className="text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.05] font-light tracking-tight">
            Where the<br />evening <em className="font-normal text-amber">slows down.</em>
          </h1>
          <p className="mt-4 text-base text-cream/85">A lakeside villa among autumn pines and mountain mist.</p>
          {/* Phones have no room for the booking card, so they get a direct way to it. */}
          <a href="#book" className="pointer-events-auto mt-5 flex min-h-12 items-center justify-center rounded-full bg-cream px-6 font-semibold text-ink md:hidden">
            Check availability
          </a>
        </div>
        {/* On phones and very short screens the card lives in the #book section instead. */}
        <div data-card className="pointer-events-auto hidden w-[20rem] shrink-0 md:[@media(min-height:480px)]:block lg:w-[23rem]">
          <BookingCard />
        </div>
      </div>
    </>
  );
}
