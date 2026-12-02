import { adminApi, AdminApiError } from "@/lib/admin-api";
import type { IncomePeriod, IncomeReport } from "@/lib/sales-types";
import { PageHeader } from "@/components/admin/PageHeader";
import { IncomeDashboard } from "./IncomeDashboard";

export const instant = false;

const periods: IncomePeriod[] = ["daily", "weekly", "monthly", "yearly"];

export default async function SalesPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const params = await searchParams;
  const period = periods.find((value) => value === params.period) ?? "monthly";
  let report: IncomeReport | null = null;
  let error: string | null = null;
  try {
    report = await adminApi<IncomeReport>(`/admin/sales/income?period=${period}`);
  } catch (cause) {
    error = cause instanceof AdminApiError ? cause.message : "Could not load the sales report";
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Sales" description="Money actually received, by day, week, month and year. Voided payments are never counted." />
      {error && <p role="alert" className="rounded-xl border border-amber/30 bg-amber/10 p-4 text-sm text-amber">{error}</p>}
      {report && <IncomeDashboard report={report} />}
    </div>
  );
}
