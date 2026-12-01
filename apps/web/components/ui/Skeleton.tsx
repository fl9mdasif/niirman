const block = "rounded-md bg-cream/10 motion-safe:animate-pulse";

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

/** A row of card skeletons, announced once to screen readers. */
export function CardGridSkeleton({ kind, count, label }: { kind: "product" | "project"; count: number; label: string }) {
  const Card = kind === "product" ? ProductCardSkeleton : ProjectCardSkeleton;
  return (
    <div role="status" aria-label={label} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} />
      ))}
    </div>
  );
}
