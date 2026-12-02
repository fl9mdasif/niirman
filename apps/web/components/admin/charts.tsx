"use client";

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { SalesCategory } from "@/lib/sales-types";
import { bucketLabel, money } from "./format";
import { categoryColor, categoryLabel } from "./ui";

type Point = { key: string; amount: string; cumulative: string };

const grid = "#ffffff14";
const axis = "#cfc8b8";
const tooltipStyle = { background: "#0a1417", border: "1px solid #ffffff2a", borderRadius: 12, color: "#f2ede3", fontSize: 12 };

/** Axis label: 750, 1.5k, 2.3k, 1.2L. One decimal keeps neighbouring ticks from reading the same. */
const compact = (value: number) => {
  if (value >= 100000) return `${(value / 100000).toLocaleString("en-BD", { maximumFractionDigits: 1 })}L`;
  if (value >= 1000) return `${(value / 1000).toLocaleString("en-BD", { maximumFractionDigits: 1 })}k`;
  return String(value);
};

/** Received income per period. Bars, since each period is a separate total. */
export function IncomeBarChart({ data, height = 288 }: { data: Point[]; height?: number }) {
  const series = data.map((point) => ({ label: bucketLabel(point.key), value: Number(point.amount) }));
  const total = series.reduce((sum, point) => sum + point.value, 0);
  return (
    <div role="img" aria-label={`Income by period, ${money(total)} in total`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} margin={{ top: 8, right: 4, bottom: 0, left: -8 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" stroke={axis} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={16} />
          <YAxis stroke={axis} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={compact} width={48} />
          <Tooltip cursor={{ fill: "#ffffff0d" }} formatter={(value) => [money(Number(value)), "Received"]} contentStyle={tooltipStyle} />
          <Bar dataKey="value" name="Received" fill={categoryColor.material} radius={[6, 6, 0, 0]} maxBarSize={36} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Running total. An area under the line shows how much has built up. */
export function CumulativeChart({ data, height = 288 }: { data: Point[]; height?: number }) {
  const series = data.map((point) => ({ label: bucketLabel(point.key), value: Number(point.cumulative) }));
  const last = series.at(-1)?.value ?? 0;
  return (
    <div role="img" aria-label={`Cumulative income, reaching ${money(last)}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 8, right: 4, bottom: 0, left: -8 }}>
          <defs>
            <linearGradient id="cumulative-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={categoryColor.design} stopOpacity={0.35} />
              <stop offset="100%" stopColor={categoryColor.design} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" stroke={axis} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={16} />
          <YAxis stroke={axis} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={compact} width={48} />
          <Tooltip formatter={(value) => [money(Number(value)), "Cumulative"]} contentStyle={tooltipStyle} />
          <Area type="monotone" dataKey="value" name="Cumulative" stroke={categoryColor.design} strokeWidth={2.5} fill="url(#cumulative-fill)" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Share of income by sales category, with a written legend so colour is never the only cue. */
export function CategoryDonut({ categories }: { categories: Record<SalesCategory, string> }) {
  const rows = (Object.keys(categoryColor) as SalesCategory[]).map((key) => ({
    key, name: categoryLabel[key], value: Number(categories[key]), color: categoryColor[key],
  }));
  const total = rows.reduce((sum, row) => sum + row.value, 0);

  if (total <= 0) return <p className="py-10 text-center text-sm text-cream/60">No income recorded yet.</p>;

  return (
    <div className="flex flex-col items-center gap-5">
      <div role="img" aria-label={`Income by category: ${rows.map((row) => `${row.name} ${money(row.value)}`).join(", ")}`} className="size-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows.filter((row) => row.value > 0)} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="100%" paddingAngle={2} stroke="none" isAnimationActive={false}>
              {rows.filter((row) => row.value > 0).map((row) => <Cell key={row.key} fill={row.color} />)}
            </Pie>
            <Tooltip formatter={(value) => money(Number(value))} contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="w-full space-y-2.5 text-sm">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-cream/80">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: row.color }} />
              {row.name}
            </span>
            <span className="text-cream tabular-nums">
              {money(row.value)} <span className="text-xs text-cream/55">{Math.round((row.value / total) * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
