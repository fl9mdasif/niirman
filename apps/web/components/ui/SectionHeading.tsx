type Props = {
  title: string;
  /** One short line under the title. */
  subtitle?: string;
  /** Lets a section point aria-labelledby at its heading. */
  id?: string;
  className?: string;
};

/** Ornament beside the title: a thin accent line fading in from the outside, ending in a dot. */
function Ornament({ side }: { side: "left" | "right" }) {
  return (
    <span aria-hidden="true" className={`flex min-w-5 flex-1 items-center gap-1.5 sm:min-w-16 sm:gap-2 ${side === "right" ? "flex-row-reverse" : ""}`}>
      <span
        className={`h-px flex-1 from-transparent to-amber/70 ${side === "left" ? "bg-linear-to-r" : "bg-linear-to-l"}`}
      />
      <span className="size-1.5 shrink-0 rounded-full bg-amber" />
    </span>
  );
}

/** Centred section title with thin accent lines and a dot on each side (ref-1). */
export function SectionHeading({ title, subtitle, id, className = "" }: Props) {
  return (
    <header className={`mx-auto max-w-3xl text-center ${className}`}>
      <div className="flex items-center gap-3 sm:gap-6">
        <Ornament side="left" />
        <h2 id={id} className="font-display text-[1.75rem] leading-tight text-balance text-cream sm:text-4xl md:text-[2.75rem]">
          {title}
        </h2>
        <Ornament side="right" />
      </div>
      {subtitle && <p className="font-body mt-4 text-base text-pretty text-cream/75 sm:text-lg">{subtitle}</p>}
    </header>
  );
}
