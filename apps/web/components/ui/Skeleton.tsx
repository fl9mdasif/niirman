const block = "rounded-md bg-cream/10 motion-safe:animate-pulse";

/** One grey placeholder shape. Pulses unless the visitor prefers reduced motion. */
export function Bone({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`${block} ${className}`} />;
}

/** Loading placeholder with the same shape as a ProductCard (4:3 image, text, price, two buttons). */
export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-3xl border border-cream/10 bg-glass">
      <div className={`aspect-4/3 ${block} rounded-none`} />
      <div className="space-y-3 p-5">
        <div className={`h-5 w-3/4 ${block}`} />
        <div className={`h-4 w-1/2 ${block}`} />
        <div className={`h-6 w-1/3 ${block}`} />
        <div className="flex gap-3 pt-2">
          <div className={`h-11 flex-1 rounded-full ${block}`} />
          <div className={`h-11 flex-1 rounded-full ${block}`} />
        </div>
      </div>
    </div>
  );
}

/** Loading placeholder with the same shape as a ProjectCard (tall 4:5 image with text at the bottom). */
export function ProjectCardSkeleton() {
  return (
    <div aria-hidden="true" className="relative aspect-4/5 overflow-hidden rounded-3xl border border-cream/10 bg-glass">
      <div className={`absolute inset-0 ${block} rounded-none`} />
      <div className="absolute inset-x-5 bottom-5 space-y-3">
        <div className={`h-6 w-2/3 ${block}`} />
        <div className={`h-4 w-1/2 ${block}`} />
      </div>
    </div>
  );
}

const gridColumns = {
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
} as const;

/** A grid of card skeletons, announced once to screen readers. */
export function CardGridSkeleton({
  kind, count, label, columns = 4,
}: { kind: "product" | "project"; count: number; label: string; columns?: 3 | 4 }) {
  const Card = kind === "product" ? ProductCardSkeleton : ProjectCardSkeleton;
  return (
    <div role="status" aria-busy="true" aria-label={label} className={`grid gap-6 ${gridColumns[columns]}`}>
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} />
      ))}
    </div>
  );
}

/** Stand-in for a homepage section (heading, line of text, cards) while its data loads. */
export function HomeSectionSkeleton({ kind, label }: { kind: "product" | "project"; label: string }) {
  return (
    <section aria-label={label} className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Bone className="h-10 w-64 max-w-full" />
        <Bone className="mt-4 h-5 w-full max-w-xl" />
        <div className="mt-10">
          <CardGridSkeleton kind={kind} count={3} label={label} columns={3} />
        </div>
      </div>
    </section>
  );
}

/** Filter pills above the /projects grid. */
export function FilterRowSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-wrap justify-center gap-3">
      <Bone className="h-11 w-36 rounded-full" />
      <Bone className="h-11 w-24 rounded-full" />
    </div>
  );
}

/** A product or project detail page while its record loads: crumb, title, picture and text. */
export function DetailPageSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="pt-28">
      <div className="mx-auto max-w-5xl px-5 pb-16 md:px-9 md:pb-24">
        <Bone className="h-4 w-48" />
        <Bone className="mt-8 h-11 w-3/4 max-w-xl" />
        <Bone className="mt-4 h-5 w-1/2 max-w-md" />
        <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:gap-10">
          <Bone className="aspect-4/3 w-full rounded-3xl" />
          <div className="space-y-4">
            <Bone className="h-6 w-1/3" />
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-11/12" />
            <Bone className="h-4 w-4/5" />
            <Bone className="mt-6 h-11 w-40 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
