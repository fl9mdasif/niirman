"use client";

import { useState } from "react";
import Form from "next/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Wallet } from "lucide-react";
import { Drawer } from "@/components/admin/Drawer";
import { FilterChips } from "@/components/admin/FilterChips";
import { money, shortDate } from "@/components/admin/format";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge, orderStatusLabel, orderStatusTone } from "@/components/admin/StatusBadge";
import { adminButton, adminCard, adminInput, categoryColor, categoryLabel } from "@/components/admin/ui";
import type { OrderFormData, SalesOrder, SalesOrderPage } from "@/lib/sales-types";
import { ToastHost, useToast } from "../Toast";
import { OrderDetail } from "./OrderDetail";
import { blankOrder, OrderForm } from "./OrderForm";
import { PaymentDrawer } from "./PaymentDrawer";

type Filters = { status: string; category: string; q: string };

const statusChips = [
  { value: "", label: "All" }, { value: "draft", label: "Draft" }, { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" }, { value: "cancelled", label: "Cancelled" },
];
const categoryChips = [
  { value: "", label: "All" }, { value: "material", label: "Material" },
  { value: "design", label: "Design" }, { value: "construction", label: "Construction" },
];

/** The order date as the Dhaka calendar day an <input type="date"> needs (a UTC slice is a day early at midnight). */
const dhakaDay = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

function orderToForm(order: SalesOrder): OrderFormData {
  const service = order.category !== "material";
  return {
    category: order.category, customerName: order.customerName, phone: order.phone ?? "", email: order.email ?? "",
    address: order.address ?? "", notes: order.notes ?? "", orderDate: dhakaDay(order.orderedAt),
    items: service ? [] : order.items.map((item) => ({
      description: item.description, productId: item.productId ?? "", quantity: item.quantity, unit: item.unit, unitPrice: item.unitPrice,
    })),
    serviceTitle: service ? (order.items[0]?.description ?? "") : "",
    budget: service ? Number(order.total).toFixed(2) : "",
  };
}

function Progress({ paid, total }: { paid: string; total: string }) {
  const percent = Number(total) > 0 ? Math.min(100, (Number(paid) / Number(total)) * 100) : 0;
  return (
    <div aria-hidden="true" className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-cream/10">
      <div className="h-full rounded-full bg-amber" style={{ width: `${percent}%` }} />
    </div>
  );
}

function CategoryTag({ category }: { category: SalesOrder["category"] }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-cream/60">
      <span aria-hidden="true" className="size-2 rounded-full" style={{ background: categoryColor[category] }} />
      {categoryLabel[category]}
    </span>
  );
}

export function OrdersManager({ orders, filters, initialDetail, prefill, error, prefillError }: {
  orders: SalesOrderPage;
  filters: Filters;
  initialDetail: SalesOrder | null;
  prefill: OrderFormData | null;
  error: string | null;
  prefillError: string | null;
}) {
  const router = useRouter();
  const { toasts, notify, dismiss } = useToast();
  const [selected, setSelected] = useState<SalesOrder | null>(initialDetail);
  const [detailOpen, setDetailOpen] = useState(!!initialDetail);
  const [form, setForm] = useState<{ mode: "create" | "edit"; initial: OrderFormData } | null>(prefill ? { mode: "create", initial: prefill } : null);
  const [paying, setPaying] = useState<SalesOrder | null>(null);

  const rows = orders.items;
  const pageCount = Math.max(1, Math.ceil(orders.total / orders.pageSize));
  const filtered = !!(filters.status || filters.category || filters.q);

  function href(patch: Partial<Filters> & { page?: number }) {
    const next = { ...filters, ...patch };
    const params = new URLSearchParams();
    if (next.status) params.set("status", next.status);
    if (next.category) params.set("category", next.category);
    if (next.q) params.set("q", next.q);
    if (patch.page && patch.page > 1) params.set("page", String(patch.page));
    const query = params.toString();
    return `/admin/orders${query ? `?${query}` : ""}`;
  }

  function openDetails(order: SalesOrder) { setSelected(order); setDetailOpen(true); }
  function startEdit(order: SalesOrder) { setSelected(order); setDetailOpen(false); setForm({ mode: "edit", initial: orderToForm(order) }); }

  const paymentAction = (order: SalesOrder) => {
    if (order.status === "cancelled") return null;
    if (Number(order.due) <= 0) return <span className="px-3 text-xs text-cream/50">Paid in full</span>;
    return (
      <button
        type="button" onClick={() => setPaying(order)} aria-label={`Add payment to ${order.number}`}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-amber transition-colors hover:bg-amber/10"
      >
        <Wallet aria-hidden="true" className="size-4" /> Add payment
      </button>
    );
  };

  const editButton = (order: SalesOrder) => (
    <button
      type="button" onClick={() => startEdit(order)} aria-label={`Edit ${order.number}`}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-amber transition-colors hover:bg-amber/10"
    >
      <Pencil aria-hidden="true" className="size-4" /> Edit
    </button>
  );

  function saved(order: SalesOrder) {
    setForm(null);
    setSelected(order);
    router.replace(`/admin/orders?order=${encodeURIComponent(order.id)}`);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Orders"
        description="Every order with what has been paid and what is still due."
        actions={
          <button type="button" onClick={() => setForm({ mode: "create", initial: blankOrder() })} className={adminButton}>
            <Plus aria-hidden="true" className="size-4" /> Add order
          </button>
        }
      />

      {prefillError && <p role="alert" className="rounded-xl border border-amber/30 bg-amber/10 p-4 text-sm text-amber">{prefillError}</p>}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="w-16 text-xs font-medium tracking-wide text-cream/50 uppercase">Status</span>
          <FilterChips
            label="Filter by status"
            chips={statusChips.map((chip) => ({ href: href({ status: chip.value, page: 1 }), label: chip.label, active: filters.status === chip.value }))}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="w-16 text-xs font-medium tracking-wide text-cream/50 uppercase">Category</span>
          <FilterChips
            label="Filter by category"
            chips={categoryChips.map((chip) => ({ href: href({ category: chip.value, page: 1 }), label: chip.label, active: filters.category === chip.value }))}
          />
        </div>
        <Form action="/admin/orders" role="search" className="flex max-w-lg gap-2">
          {filters.status && <input type="hidden" name="status" value={filters.status} />}
          {filters.category && <input type="hidden" name="category" value={filters.category} />}
          <label htmlFor="order-search" className="sr-only">Search orders</label>
          <div className="relative flex-1">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cream/40" />
            <input id="order-search" name="q" type="search" defaultValue={filters.q} placeholder="Customer, phone or NIR-000123" className={`${adminInput} pl-10`} />
          </div>
          <button type="submit" className="min-h-11 rounded-full border border-cream/20 px-5 text-sm font-medium text-cream/80 transition-colors hover:border-amber/50 hover:text-cream">Search</button>
        </Form>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-amber/30 bg-amber/10 p-4 text-sm text-amber">{error}</p>
      ) : rows.length === 0 ? (
        <div className={`${adminCard} p-8 text-center`}>
          <p className="text-sm text-cream/70">{filtered ? "No orders match these filters." : "No orders yet. Add one here or turn a lead into an order."}</p>
          {filtered && <Link href="/admin/orders" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-amber hover:underline">Clear filters</Link>}
        </div>
      ) : (
        <>
          <p className="text-sm text-cream/60 tabular-nums">{orders.total} order{orders.total === 1 ? "" : "s"}</p>

          <div className="hidden overflow-x-auto rounded-2xl border border-cream/10 md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-cream/10 text-xs tracking-wide text-cream/55 uppercase">
                  <th scope="col" className="px-4 py-3 font-medium">Order</th>
                  <th scope="col" className="px-4 py-3 font-medium">Customer</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Budget</th>
                  <th scope="col" className="w-40 px-4 py-3 text-right font-medium">Paid</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Due</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-2 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr key={order.id} className="border-b border-cream/5 transition-colors last:border-0 hover:bg-cream/[0.04]">
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => openDetails(order)} className="min-h-11 text-left font-medium text-cream hover:text-amber">
                        {order.number}
                        <span className="block text-xs font-normal text-cream/50">{shortDate(order.orderedAt)}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-cream/85">
                      {order.customerName}
                      <span className="block"><CategoryTag category={order.category} /></span>
                    </td>
                    <td className="px-4 py-3 text-right text-cream tabular-nums">{money(order.total)}</td>
                    <td className="px-4 py-3 text-right text-cream/85 tabular-nums">{money(order.paid)}<Progress paid={order.paid} total={order.total} /></td>
                    <td className={`px-4 py-3 text-right tabular-nums ${Number(order.due) > 0 ? "font-medium text-amber" : "text-cream/50"}`}>{money(order.due)}</td>
                    <td className="px-4 py-3"><StatusBadge tone={orderStatusTone[order.status]}>{orderStatusLabel[order.status]}</StatusBadge></td>
                    <td className="px-2 py-3"><div className="flex items-center justify-end gap-1">{paymentAction(order)}{editButton(order)}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {rows.map((order) => (
              <li key={order.id} className={`${adminCard} transition-colors hover:border-amber/40`}>
                <button type="button" onClick={() => openDetails(order)} className="w-full p-4 text-left">
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span className="block font-medium text-cream">{order.number}</span>
                      <span className="block text-xs text-cream/50">{shortDate(order.orderedAt)}</span>
                    </span>
                    <StatusBadge tone={orderStatusTone[order.status]}>{orderStatusLabel[order.status]}</StatusBadge>
                  </span>
                  <span className="mt-2 block text-sm text-cream/85">{order.customerName}</span>
                  <span className="block"><CategoryTag category={order.category} /></span>
                  <span className="mt-3 grid grid-cols-3 gap-2 text-xs tabular-nums">
                    <span><span className="block text-cream/50">Budget</span><span className="text-cream">{money(order.total)}</span></span>
                    <span><span className="block text-cream/50">Paid</span><span className="text-cream">{money(order.paid)}</span></span>
                    <span><span className="block text-cream/50">Due</span><span className={Number(order.due) > 0 ? "font-medium text-amber" : "text-cream/50"}>{money(order.due)}</span></span>
                  </span>
                  <Progress paid={order.paid} total={order.total} />
                </button>
                <div className="flex flex-wrap items-center justify-end gap-1 border-t border-cream/10 px-2 py-1">{paymentAction(order)}{editButton(order)}</div>
              </li>
            ))}
          </ul>

          {pageCount > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
              {orders.page > 1 ? (
                <Link href={href({ page: orders.page - 1 })} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-cream/20 px-4 text-sm text-cream/80 hover:border-amber/50">
                  <ChevronLeft aria-hidden="true" className="size-4" /> Previous
                </Link>
              ) : <span />}
              <span className="text-sm text-cream/60 tabular-nums">Page {orders.page} of {pageCount}</span>
              {orders.page < pageCount ? (
                <Link href={href({ page: orders.page + 1 })} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-cream/20 px-4 text-sm text-cream/80 hover:border-amber/50">
                  Next <ChevronRight aria-hidden="true" className="size-4" />
                </Link>
              ) : <span />}
            </nav>
          )}
        </>
      )}

      {selected && (
        <Drawer
          open={detailOpen}
          onClose={() => setDetailOpen(false)}
          title={selected.number}
          subtitle={`${selected.customerName} · ${shortDate(selected.orderedAt)}`}
        >
          <OrderDetail
            order={selected}
            onNotify={notify}
            onChanged={(order) => { setSelected(order); router.refresh(); }}
            onEdit={() => startEdit(selected)}
          />
        </Drawer>
      )}

      {paying && (
        <PaymentDrawer
          key={paying.id}
          order={paying}
          onClose={() => setPaying(null)}
          onRecorded={() => { setPaying(null); notify("success", "Payment recorded"); router.refresh(); }}
        />
      )}

      {form && (
        <OrderForm
          key={`${form.mode}-${JSON.stringify(form.initial.source ?? null)}-${selected?.id ?? ""}`}
          mode={form.mode}
          initial={form.initial}
          orderId={form.mode === "edit" ? selected?.id : undefined}
          paid={form.mode === "edit" && selected ? Number(selected.paid) : 0}
          moneyLocked={form.mode === "edit" && !!selected && ["completed", "cancelled"].includes(selected.status)}
          onSaved={saved}
          onClose={() => setForm(null)}
          onNotify={notify}
        />
      )}

      <ToastHost toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
