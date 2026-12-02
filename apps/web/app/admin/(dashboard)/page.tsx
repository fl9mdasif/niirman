import Link from "next/link";
import { ArrowUpRight, Banknote, CalendarCheck, ClipboardList, Inbox, Megaphone, Package, Receipt, Wallet } from "lucide-react";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { CalBookingsError, getConsultationBookings, type ConsultationBooking } from "@/lib/cal-bookings";
import type { OverviewReport } from "@/lib/sales-types";
import { ActivityCard, activityRow } from "@/components/admin/ActivityCard";
import { CategoryDonut, IncomeBarChart } from "@/components/admin/charts";
import { dateTime, money, shortDate } from "@/components/admin/format";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { StatusBadge, orderStatusLabel, orderStatusTone } from "@/components/admin/StatusBadge";
import { adminCard, categoryLabel } from "@/components/admin/ui";

// Always fetches fresh from apps/api (cache: "no-store") — not meant to be instant-navigable.
export const instant = false;

const message = (error: unknown, fallback: string) => (error instanceof AdminApiError ? error.message : fallback);

async function count(path: string) {
  try {
    return (await adminApi<unknown[]>(path)).length;
  } catch {
    return null;
  }
}

/** The five newest consultation bookings. Cal.com being down must not take the whole page with it. */
async function latestMeetings(): Promise<{ rows: ConsultationBooking[]; error: string | null }> {
  try {
    const { bookings } = await getConsultationBookings();
    const rows = [...bookings].sort((a, b) => (b.createdAt ?? b.start).localeCompare(a.createdAt ?? a.start)).slice(0, 5);
    return { rows, error: null };
  } catch (error) {
    const notConnected = error instanceof CalBookingsError && error.kind === "configuration";
    return { rows: [], error: notConnected ? "Cal.com is not connected." : "Could not load meetings from Cal.com." };
  }
}

export default async function AdminOverviewPage() {
  const [report, meetings, products, projects] = await Promise.all([
    adminApi<OverviewReport>("/admin/sales/overview")
      .then((value) => ({ value, error: null as string | null }))
      .catch((error) => ({ value: null, error: message(error, "Could not load sales data") })),
    latestMeetings(),
    count("/admin/products"),
    count("/admin/projects"),
  ]);
  const data = report.value;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Overview" description="Money in, work in progress and enquiries waiting for you." />

      {report.error && (
        <p role="alert" className="rounded-xl border border-amber/30 bg-amber/10 p-4 text-sm text-amber">{report.error}</p>
      )}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Income this month"
              value={money(data.income.month)}
              change={data.income.monthChangePercent}
              hint={`vs ${money(data.income.lastMonth)} last month`}
              icon={Wallet}
            />
            <StatCard label="Outstanding due" value={money(data.outstandingDue)} hint="Still to collect on live orders" icon={ClipboardList} />
            <StatCard
              label="Open orders"
              value={String(data.orders.draft + data.orders.confirmed)}
              hint={`${data.orders.confirmed} confirmed · ${data.orders.draft} draft · ${data.orders.completed} done`}
              icon={ClipboardList}
            />
            <StatCard label="New leads" value={String(data.newLeads30d)} hint="In the last 30 days" icon={Inbox} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <section className={`${adminCard} p-5 lg:col-span-2`} aria-label="Income, last 12 months">
              <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl text-cream">Income, last 12 months</h2>
                  <p className="mt-1 text-xs text-cream/55">Received payments only · Asia/Dhaka</p>
                </div>
                <dl className="flex gap-6 text-right">
                  {[
                    ["Today", data.income.today],
                    ["This week", data.income.week],
                    ["This year", data.income.year],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-xs text-cream/55">{label}</dt>
                      <dd className="mt-0.5 text-sm font-medium text-cream tabular-nums">{money(value!)}</dd>
                    </div>
                  ))}
                </dl>
              </header>
              <div className="mt-5">
                <IncomeBarChart data={data.monthly} height={260} />
              </div>
              <Link href="/admin/sales" className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-amber hover:text-amber/80">
                Open sales report <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </section>

            <section className={`${adminCard} p-5`} aria-label="Income by category">
              <h2 className="font-display text-xl text-cream">By category</h2>
              <p className="mt-1 text-xs text-cream/55">Last 12 months</p>
              <div className="mt-5">
                <CategoryDonut categories={data.categories} />
              </div>
            </section>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
            <ActivityCard title="Latest leads" icon={Inbox} href="/admin/leads" empty="No leads yet." className="xl:col-span-2">
              {data.latest.leads.map((lead) => (
                <li key={`${lead.kind}-${lead.id}`}>
                  <Link href={`/admin/leads?cat=${lead.kind === "orderLead" ? "buy" : "contact"}&lead=${lead.kind}:${lead.id}`} className={activityRow}>
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-cream">{lead.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-cream/55">{lead.kind === "orderLead" ? "Buy Now" : "Contact"} · {lead.detail}</span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge tone={lead.converted ? "success" : "warning"}>{lead.converted ? "Converted" : "New"}</StatusBadge>
                      <span className="text-xs text-cream/55 tabular-nums">{shortDate(lead.createdAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ActivityCard>

            <ActivityCard title="Latest meetings" icon={CalendarCheck} href="/admin/leads?cat=meeting" empty="No meetings booked yet." notice={meetings.error} className="xl:col-span-2">
              {meetings.rows.map((booking) => {
                const guest = booking.attendees[0];
                const off = booking.status === "cancelled" || booking.status === "rejected";
                return (
                  <li key={booking.uid}>
                    <Link href={`/admin/leads?cat=meeting&lead=calBooking:${encodeURIComponent(booking.uid)}`} className={activityRow}>
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-cream">{guest?.name ?? booking.title}</span>
                        <span className="mt-0.5 block truncate text-xs text-cream/55">{dateTime(booking.start)}</span>
                      </span>
                      <StatusBadge tone={off ? "danger" : booking.status === "pending" ? "warning" : "info"}>
                        {off ? "Cancelled" : booking.status === "pending" ? "Pending" : "Booked"}
                      </StatusBadge>
                    </Link>
                  </li>
                );
              })}
            </ActivityCard>

            <ActivityCard title="Latest orders" icon={ClipboardList} href="/admin/orders" empty="No orders yet." className="xl:col-span-2">
              {data.latest.orders.map((order) => (
                <li key={order.id}>
                  <Link href={`/admin/orders?order=${order.id}`} className={activityRow}>
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-cream">{order.customerName}</span>
                      <span className="mt-0.5 block truncate text-xs text-cream/55">{order.number} · {categoryLabel[order.category]} · {money(order.total)}</span>
                    </span>
                    <StatusBadge tone={orderStatusTone[order.status]}>{orderStatusLabel[order.status]}</StatusBadge>
                  </Link>
                </li>
              ))}
            </ActivityCard>

            <ActivityCard title="Latest payments" icon={Receipt} href="/admin/sales" empty="No payments received yet." className="xl:col-span-3">
              {data.latest.payments.map((payment) => (
                <li key={payment.id}>
                  <Link href={`/admin/orders?order=${payment.orderId}`} className={activityRow}>
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-cream">{payment.customerName}</span>
                      <span className="mt-0.5 block truncate text-xs text-cream/55">
                        {payment.orderNumber} · {payment.method === "bank" ? "Bank transfer" : "Mobile payment"} · {shortDate(payment.receivedAt)}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-medium text-[#86d6a3] tabular-nums">+{money(payment.amount)}</span>
                  </Link>
                </li>
              ))}
            </ActivityCard>

            <ActivityCard title="Balance due" icon={Banknote} href="/admin/orders" empty="Every live order is paid up." className="md:col-span-2 xl:col-span-3">
              {data.attention.dueOrders.map((order) => (
                <li key={order.id}>
                  <Link href={`/admin/orders?order=${order.id}`} className={activityRow}>
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-cream">{order.customerName}</span>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-cream/55">
                        {order.number}
                        <StatusBadge tone={orderStatusTone[order.status]}>{orderStatusLabel[order.status]}</StatusBadge>
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-medium text-amber tabular-nums">{money(order.due)}</span>
                  </Link>
                </li>
              ))}
            </ActivityCard>
          </div>
        </>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { label: "Products", href: "/admin/products", icon: Package, total: products },
          { label: "Projects", href: "/admin/projects", icon: Megaphone, total: projects },
        ].map(({ label, href, icon: Icon, total }) => (
          <Link key={label} href={href} className={`${adminCard} flex min-h-11 items-center justify-between gap-3 px-5 py-4 transition-colors hover:border-amber/40`}>
            <span className="flex items-center gap-3 text-sm text-cream/80">
              <Icon aria-hidden="true" className="size-4.5 text-amber" strokeWidth={1.8} />
              {label} in the catalogue
            </span>
            <span className="text-xl font-semibold text-cream tabular-nums">{total ?? "—"}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
