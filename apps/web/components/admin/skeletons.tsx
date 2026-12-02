import type { ReactNode } from "react";
import { Bone } from "@/components/ui/Skeleton";
import { adminCard } from "./ui";

/** Wraps a loading screen once, so a screen reader hears "Loading…" a single time, not every bar. */
export function AdminLoading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" className="mx-auto max-w-6xl space-y-6">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function HeaderSkeleton({ action = false }: { action?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2.5">
        <Bone className="h-9 w-48" />
        <Bone className="h-4 w-72 max-w-full" />
      </div>
      {action && <Bone className="h-11 w-32 rounded-full" />}
    </div>
  );
}

export function StatsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`${adminCard} p-5`}>
          <Bone className="h-3 w-28" />
          <Bone className="mt-4 h-8 w-32" />
          <Bone className="mt-3 h-3 w-40 max-w-full" />
        </div>
      ))}
    </div>
  );
}

export function ChipsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: count }, (_, i) => (
        <Bone key={i} className="h-11 w-24 rounded-full" />
      ))}
    </div>
  );
}

const barHeights = [40, 62, 35, 78, 55, 90, 48, 70, 30, 66, 52, 84];

export function ChartCardSkeleton({ className = "", height = 260 }: { className?: string; height?: number }) {
  return (
    <div className={`${adminCard} p-5 ${className}`}>
      <Bone className="h-6 w-48" />
      <Bone className="mt-2 h-3 w-36" />
      <div style={{ height }} className="mt-5 flex items-end gap-2" aria-hidden="true">
        {barHeights.map((percent, i) => (
          <div key={i} className="flex-1" style={{ height: `${percent}%` }}>
            <Bone className="h-full w-full rounded-b-none" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className={`${adminCard} overflow-hidden`}>
      <div className="flex gap-6 border-b border-cream/10 px-5 py-4">
        {Array.from({ length: columns }, (_, i) => (
          <Bone key={i} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-center gap-6 border-b border-cream/5 px-5 py-4 last:border-b-0">
          {Array.from({ length: columns }, (_, col) => (
            <Bone key={col} className={`h-4 flex-1 ${col === 0 ? "max-w-40" : ""}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ListCardsSkeleton({ count = 3 }: { count?: number }) {
  // Five boxes sit three over two, like the real Overview; three sit in one row.
  const wide = count === 5;
  return (
    <div className={`grid gap-4 ${wide ? "md:grid-cols-2 xl:grid-cols-6" : "lg:grid-cols-3"}`}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`${adminCard} p-5 ${wide ? (i < 3 ? "xl:col-span-2" : i === 4 ? "md:col-span-2 xl:col-span-3" : "xl:col-span-3") : ""}`}>
          <Bone className="h-4 w-32" />
          {Array.from({ length: 3 }, (_, row) => (
            <div key={row} className="mt-4 flex items-center justify-between gap-3">
              <div className="flex-1 space-y-2">
                <Bone className="h-4 w-3/4" />
                <Bone className="h-3 w-1/2" />
              </div>
              <Bone className="h-4 w-14" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
