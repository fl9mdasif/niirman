/** Class tokens shared by every admin screen, so cards, inputs and buttons stay consistent. */

export const adminCard = "rounded-2xl border border-cream/10 bg-glass";

export const adminInput =
  "min-h-11 w-full rounded-xl border border-cream/15 bg-cream/5 px-3.5 text-sm text-cream placeholder:text-cream/35 transition-colors hover:border-cream/25 focus-visible:border-amber disabled:opacity-50";

export const adminLabel = "mb-1.5 block text-xs font-medium tracking-wide text-cream/60";

export const adminButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber px-5 text-sm font-semibold text-ink transition-colors hover:bg-amber/90 disabled:opacity-60";

export const adminButtonGhost =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-cream/20 px-5 text-sm font-medium text-cream/80 transition-colors hover:border-amber/50 hover:text-cream disabled:opacity-60";

/** Category colours are reused by the charts, the badges and the order table. */
export const categoryColor = {
  material: "#e8a33d",
  design: "#78b8a4",
  construction: "#8aa3d3",
} as const;

export const categoryLabel = {
  material: "Material",
  design: "Design",
  construction: "Construction",
} as const;
