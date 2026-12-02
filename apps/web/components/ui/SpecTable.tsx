import type { SpecItem } from "@niirman/shared";

/** A simple label/value spec sheet for a product's own page. Renders nothing when empty. */
export function SpecTable({ specs, title }: { specs: SpecItem[]; title: string }) {
  if (specs.length === 0) return null;

  return (
    <div>
      <h2 className="font-display text-xl text-cream">{title}</h2>
      <dl className="mt-3 divide-y divide-cream/10 rounded-2xl border border-cream/10">
        {specs.map((row, index) => (
          <div key={row.label + index} className="flex justify-between gap-4 px-4 py-3 text-sm">
            <dt className="text-cream/70">{row.label}</dt>
            <dd className="font-medium text-cream">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
