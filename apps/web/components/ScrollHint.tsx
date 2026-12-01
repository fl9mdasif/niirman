/**
 * The cue at the bottom centre of the first screen. Phones: mouse and label on one line.
 * Wider screens: mouse, label and chevron stacked.
 * ScrollHero fades it out through `data-hint` once the tour starts.
 */
export function ScrollHint({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" data-hint onClick={onClick}
      className="absolute inset-x-0 bottom-2 mx-auto flex min-h-11 w-fit items-center gap-2.5 px-3 text-xs font-medium text-cream/85 uppercase md:flex-col md:gap-1.5">
      {/* An outlined scroll-mouse: the dot drifts down inside the body, like a real scroll wheel. */}
      <svg viewBox="0 0 16 26" className="h-[1.6rem] w-4" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <rect x="1" y="1" width="14" height="24" rx="7" />
        <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" className="motion-safe:animate-scroll-dot" />
      </svg>
      {/* The left padding balances the tracking after the last letter, so the text sits dead centre. */}
      <span className="pl-[0.2em] tracking-[0.2em] whitespace-nowrap">{label}</span>
      {/* Left out where height is tight, so the cue never crowds the text above it. */}
      <svg viewBox="0 0 16 10" className="hero-cue-chevron h-2.5 w-4 motion-safe:animate-bounce max-xl:[@media(max-height:700px)]:hidden" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m2 2 6 6 6-6" />
      </svg>
    </button>
  );
}
