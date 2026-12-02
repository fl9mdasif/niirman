import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { adminCard } from "./ui";

/**
 * One headline number. `change` is a percentage versus the previous period; its arrow and sign
 * carry the meaning, so it never relies on colour alone.
 */
export function StatCard({
  label, value, hint, icon: Icon, change,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  change?: number | null;
}) {
  return (
    <div className={`${adminCard} p-5`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-cream/60 uppercase">{label}</p>
        {Icon && <Icon aria-hidden="true" className="size-4.5 text-amber/80" strokeWidth={1.6} />}
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-cream tabular-nums">{value}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-cream/60">
        {change != null && (
          <span className={`inline-flex items-center gap-0.5 font-medium ${change >= 0 ? "text-[#7fcf9c]" : "text-[#e58b8b]"}`}>
            {change >= 0 ? <ArrowUpRight aria-hidden="true" className="size-3.5" /> : <ArrowDownRight aria-hidden="true" className="size-3.5" />}
            {change >= 0 ? "+" : ""}{change}%
          </span>
        )}
        {hint && <span>{hint}</span>}
      </div>
    </div>
  );
}
