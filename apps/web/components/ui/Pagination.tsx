"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

const chip =
  "grid min-h-11 min-w-11 place-items-center rounded-full border px-3 text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40";
const inactive = "border-cream/20 text-cream/80 hover:border-amber/50 hover:text-cream";
const active = "border-amber bg-amber text-ink";

/** Page-number pagination, styled like the filter chips above it. Same on every screen size. */
export function Pagination({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (page: number) => void }) {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page" className={`${chip} ${inactive}`}>
        <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2} />
      </button>

      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? "page" : undefined}
          className={`${chip} ${n === page ? active : inactive}`}
        >
          {n}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === pageCount}
        aria-label="Next page"
        className={`${chip} ${inactive}`}
      >
        <ChevronRight aria-hidden="true" className="size-4" strokeWidth={2} />
      </button>
    </nav>
  );
}
