import { CalendarRange, Sigma, Trophy, Wallet } from "lucide-react";
import type { IncomePeriod, IncomeReport } from "@/lib/sales-types";
import { CategoryDonut, CumulativeChart, IncomeBarChart } from "@/components/admin/charts";
import { FilterChips } from "@/components/admin/FilterChips";
import { bucketLabel, money } from "@/components/admin/format";
import { StatCard } from "@/components/admin/StatCard";
import { adminCard } from "@/components/admin/ui";

const periods: { key: IncomePeriod; label: string; unit: string; span: string }[] = [
  { key: "daily", label: "Daily", unit: "day", span: "Last 30 days" },
  { key: "weekly", label: "Weekly", unit: "week", span: "Last 12 weeks" },
  { key: "monthly", label: "Monthly", unit: "month", span: "Last 12 months" },
  { key: "yearly", label: "Yearly", unit: "year", span: "Last 5 years" },
];

/** The income report: period switch, headline numbers, three charts and the raw table. */
export function IncomeDashboard({ report }: { report: IncomeReport }) {
  const current = periods.find((item) => item.key === report.period)!;
  const amounts = report.buckets.map((bucket) => Number(bucket.amount));
  const total = Number(report.total);
  const best = report.buckets.reduce((top, bucket) => (Number(bucket.amount) > Number(top.amount) ? bucket : top), report.buckets[0]!);
  const hasIncome = total > 0;

  return (
    <div className="space-y-6">
      <FilterChips
        label="Income period"
        chips={periods.map((item) => ({ href: `/admin/sales?period=${item.key}`, label: item.label, active: item.key === report.period }))}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Received" value={money(report.total)} hint={current.span} icon={Wallet} />
        <StatCard label={`Average per ${current.unit}`} value={money(total / Math.max(1, amounts.length))} hint="Across the whole window" icon={Sigma} />
        <StatCard
          label={`Best ${current.unit}`}
          value={hasIncome ? money(best.amount) : "—"}
          hint={hasIncome ? bucketLabel(best.key) : "Nothing received yet"}
          icon={Trophy}
        />
        <StatCard
          label="Active periods"
          value={`${amounts.filter((amount) => amount > 0).length} / ${amounts.length}`}
          hint={`${current.unit}s with income`}
          icon={CalendarRange}
        />
      </div>

      {!hasIncome ? (
        <p className={`${adminCard} p-8 text-center text-sm text-cream/65`}>No payments were recorded in this period.</p>
      ) : (
        <div className="grid gap-4 xl:grid-cols-3">
          <section className={`${adminCard} p-5 xl:col-span-2`} aria-label="Income by period">
            <h2 className="font-display text-xl text-cream">Income by {current.unit}</h2>
            <div className="mt-4"><IncomeBarChart data={report.buckets} /></div>
          </section>
          <section className={`${adminCard} p-5`} aria-label="Income by category">
            <h2 className="font-display text-xl text-cream">By category</h2>
            <div className="mt-5"><CategoryDonut categories={report.categories} /></div>
          </section>
          <section className={`${adminCard} p-5 xl:col-span-3`} aria-label="Cumulative income">
            <h2 className="font-display text-xl text-cream">Cumulative income</h2>
            <div className="mt-4"><CumulativeChart data={report.buckets} height={240} /></div>
          </section>
        </div>
      )}

      <section className={`${adminCard} overflow-x-auto`} aria-label="Income data">
        <h2 className="p-5 pb-3 font-display text-lg text-cream">Income data</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-t border-cream/10 text-xs tracking-wide text-cream/55 uppercase">
              <th scope="col" className="px-5 py-3 font-medium">Period</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Received</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Cumulative</th>
            </tr>
          </thead>
          <tbody>
            {[...report.buckets].reverse().map((bucket) => (
              <tr key={bucket.key} className="border-t border-cream/5 text-cream/80 odd:bg-cream/[0.02]">
                <td className="px-5 py-2.5">{bucketLabel(bucket.key)}</td>
                <td className="px-5 py-2.5 text-right tabular-nums">{money(bucket.amount)}</td>
                <td className="px-5 py-2.5 text-right text-cream/60 tabular-nums">{money(bucket.cumulative)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
