import Link from "next/link";

export type Chip = { href: string; label: string; active: boolean; count?: number };

/** Link-based filter pills (state lives in the URL, so views are shareable and back-button safe). */
export function FilterChips({ label, chips }: { label: string; chips: Chip[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.href}
          href={chip.href}
          scroll={false}
          aria-current={chip.active ? "page" : undefined}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
            chip.active
              ? "border-amber bg-amber text-ink"
              : "border-cream/15 text-cream/75 hover:border-amber/50 hover:text-cream"
          }`}
        >
          {chip.label}
          {chip.count != null && (
            <span className={`rounded-full px-1.5 text-xs tabular-nums ${chip.active ? "bg-ink/15" : "bg-cream/10 text-cream/70"}`}>
              {chip.count}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
