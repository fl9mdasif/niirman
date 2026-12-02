"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, Wallet } from "lucide-react";
import { dateTime, money, shortDate } from "@/components/admin/format";
import { StatusBadge, orderStatusLabel, orderStatusTone } from "@/components/admin/StatusBadge";
import { adminButton, adminButtonGhost, adminInput, categoryColor, categoryLabel } from "@/components/admin/ui";
import type { SalesOrder, SalesStatus } from "@/lib/sales-types";
import { PaymentForm } from "./PaymentForm";
import { request } from "./request";

const compactInput = `${adminInput} min-h-10`;
/** A stored timestamp as the YYYY-MM-DD an <input type="date"> needs, in Dhaka time. */
const dhakaDate = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-t border-cream/10 pt-6 first:border-t-0 first:pt-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-display text-lg text-cream">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-cream/50">{label}</dt>
      <dd className="mt-0.5 break-words text-cream">{children}</dd>
    </div>
  );
}

/** Everything about one order: money, status, milestones and payments. Rendered inside a Drawer. */
export function OrderDetail({ order, onChanged, onEdit, onNotify }: {
  order: SalesOrder;
  onChanged: (order: SalesOrder) => void;
  onEdit: () => void;
  onNotify: (kind: "success" | "error", message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [milestone, setMilestone] = useState({ title: "", dueDate: "", note: "" });
  const [editing, setEditing] = useState<{ id: string; title: string; dueDate: string; note: string } | null>(null);
  const [voidingId, setVoidingId] = useState<string | null>(null);
  const [voidReason, setVoidReason] = useState("");
  const base = `orders/${encodeURIComponent(order.id)}`;

  const isService = order.category !== "material";
  const service = isService ? order.items[0] : undefined;
  const total = Number(order.total);
  const paid = Number(order.paid);
  const due = Number(order.due);
  const percent = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  const open = order.status === "draft" || order.status === "confirmed";
  const noMoney = order.paid === "0.00";

  async function refresh() {
    const response = await fetch(`/api/admin/sales/${base}`, { cache: "no-store" });
    if (!response.ok) throw new Error("Could not refresh the order");
    onChanged(await response.json());
  }

  async function perform(action: () => Promise<unknown>, success?: string) {
    setBusy(true); setError(null);
    try {
      await action();
      await refresh();
      if (success) onNotify("success", success);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not save the change";
      setError(message);
      onNotify("error", message);
    } finally { setBusy(false); }
  }

  async function changeStatus(status: SalesStatus) {
    await perform(async () => {
      try { await request(`${base}/status`, "PATCH", { status, acknowledgeWarnings: false }); }
      catch (cause) {
        const warnings = (cause as Error & { warnings?: string[] }).warnings;
        if (status === "completed" && warnings?.length && confirm(`${warnings.join(". ")}. Mark this order completed anyway?`)) {
          await request(`${base}/status`, "PATCH", { status, acknowledgeWarnings: true });
          return;
        }
        throw cause;
      }
    }, `Order ${orderStatusLabel[status].toLowerCase()}`);
  }

  const sourceHref = order.sourceOrderLeadId ? `/admin/leads?cat=buy&lead=orderLead:${encodeURIComponent(order.sourceOrderLeadId)}`
    : order.sourceInquiryLeadId ? `/admin/leads?cat=contact&lead=inquiryLead:${encodeURIComponent(order.sourceInquiryLeadId)}`
    : order.sourceCalUid ? `/admin/leads?cat=meeting&lead=calBooking:${encodeURIComponent(order.sourceCalUid)}` : null;

  return (
    <div className="space-y-6 text-sm">
      <div className="flex flex-wrap items-center gap-2.5">
        <StatusBadge tone={orderStatusTone[order.status]}>{orderStatusLabel[order.status]}</StatusBadge>
        <span className="inline-flex items-center gap-2 text-xs text-cream/70">
          <span aria-hidden="true" className="size-2 rounded-full" style={{ background: categoryColor[order.category] }} />
          {categoryLabel[order.category]} order
        </span>
        <div className="ml-auto flex items-center gap-1">
          {order.status !== "cancelled" && due > 0 && (
            <button
              type="button"
              onClick={() => {
                const form = document.getElementById("order-payment");
                form?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
                document.getElementById("order-payment-amount")?.focus({ preventScroll: true });
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-amber hover:bg-amber/10"
            >
              <Wallet aria-hidden="true" className="size-4" /> Add payment
            </button>
          )}
          <button type="button" onClick={onEdit} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-amber hover:bg-amber/10">
            <Pencil aria-hidden="true" className="size-4" /> Edit
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-cream/10 bg-cream/[0.03] p-4">
        <div className="grid grid-cols-3 gap-3">
          <div><p className="text-xs text-cream/50">{isService ? "Budget" : "Total"}</p><p className="mt-0.5 text-base font-semibold text-cream tabular-nums">{money(total)}</p></div>
          <div><p className="text-xs text-cream/50">Paid</p><p className="mt-0.5 text-base font-semibold text-[#86d6a3] tabular-nums">{money(paid)}</p></div>
          <div><p className="text-xs text-cream/50">Due</p><p className="mt-0.5 text-base font-semibold text-amber tabular-nums">{money(due)}</p></div>
        </div>
        <div
          role="progressbar" aria-label="Share of the total received" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream/10"
        >
          <div className="h-full rounded-full bg-amber transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-cream/50">{percent}% received</p>
      </div>

      <Section title="Customer">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <Row label="Name">{order.customerName}</Row>
          <Row label="Order date">{shortDate(order.orderedAt)}</Row>
          <Row label="Phone">{order.phone || "—"}</Row>
          <Row label="Email">{order.email || "—"}</Row>
        </dl>
        {order.address && <p className="mt-3 text-cream/80"><span className="text-cream/50">Address: </span>{order.address}</p>}
        {sourceHref && (
          <p className="mt-3">
            <Link href={sourceHref} className="inline-flex min-h-11 items-center gap-1.5 font-medium text-amber hover:underline">
              View source lead <ExternalLink aria-hidden="true" className="size-3.5" />
            </Link>
            {order.sourceOccurredAt && <span className="ml-2 text-xs text-cream/50">Lead received {shortDate(order.sourceOccurredAt)}</span>}
          </p>
        )}
      </Section>

      {isService ? (
        <Section title="Service">
          <p className="font-medium text-cream">{service?.description ?? "Service"}</p>
          {order.notes && <p className="mt-2 whitespace-pre-wrap text-cream/75"><span className="text-cream/50">Scope: </span>{order.notes}</p>}
        </Section>
      ) : (
        <Section title="Items">
          <div className="divide-y divide-cream/10 rounded-xl border border-cream/10">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-4 px-3.5 py-3">
                <span className="text-cream">
                  {item.description}
                  <span className="block text-xs text-cream/50 tabular-nums">{item.quantity} {item.unit} × {money(item.unitPrice)}</span>
                </span>
                <strong className="font-semibold text-cream tabular-nums">{money(Number(item.quantity) * Number(item.unitPrice))}</strong>
              </div>
            ))}
          </div>
          {order.notes && <p className="mt-3 whitespace-pre-wrap text-cream/75"><span className="text-cream/50">Notes: </span>{order.notes}</p>}
        </Section>
      )}

      {(open || order.status === "completed") && (
        <Section title="Status">
          <div className="flex flex-wrap gap-2.5">
            {order.status === "draft" && <button type="button" disabled={busy} onClick={() => void changeStatus("confirmed")} className={adminButton}>Confirm order</button>}
            {order.status === "confirmed" && <button type="button" disabled={busy} onClick={() => void changeStatus("completed")} className={adminButton}>Mark completed</button>}
            {open && noMoney && <button type="button" disabled={busy} onClick={() => { if (confirm("Cancel this order?")) void changeStatus("cancelled"); }} className={adminButtonGhost}>Cancel order</button>}
            {open && !noMoney && <p className="text-xs text-cream/55">Void the recorded payments first if this order must be cancelled.</p>}
            {order.status === "completed" && <p className="text-xs text-cream/55">This order is complete.</p>}
          </div>
        </Section>
      )}

      <Section title="Milestones">
        {order.milestones.length === 0 && <p className="text-cream/55">No milestones yet.</p>}
        <div className="space-y-2">
          {order.milestones.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-cream/10 p-3">
              {editing?.id === item.id ? (
                <form
                  className="grid gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void perform(async () => {
                      await request(`${base}/milestones/${item.id}`, "PATCH", {
                        title: editing.title,
                        dueAt: editing.dueDate ? `${editing.dueDate}T00:00:00+06:00` : null,
                        note: editing.note.trim() || null,
                      });
                      setEditing(null);
                    }, "Milestone updated");
                  }}
                >
                  <input aria-label="Milestone title" required className={compactInput} value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} />
                  <div className="grid grid-cols-2 gap-2">
                    <input aria-label="Milestone due date" type="date" className={compactInput} value={editing.dueDate} onChange={(event) => setEditing({ ...editing, dueDate: event.target.value })} />
                    <input aria-label="Milestone note" placeholder="Note (optional)" className={compactInput} value={editing.note} onChange={(event) => setEditing({ ...editing, note: event.target.value })} />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" disabled={busy} className={`${adminButton} min-h-10`}>Save</button>
                    <button type="button" disabled={busy} onClick={() => setEditing(null)} className={`${adminButtonGhost} min-h-10`}>Cancel</button>
                  </div>
                </form>
              ) : (
              <>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-cream">{item.title}</p>
                  <p className="mt-0.5 text-xs text-cream/55">{item.dueAt ? `Due ${shortDate(item.dueAt)}` : "No due date"}{item.note ? ` · ${item.note}` : ""}</p>
                </div>
                <select
                  aria-label={`Status for ${item.title}`} disabled={busy || order.status === "cancelled"}
                  className="min-h-10 rounded-lg border border-cream/15 bg-ink px-2 text-xs text-cream"
                  value={item.status}
                  onChange={(event) => void perform(() => request(`${base}/milestones/${item.id}`, "PATCH", { status: event.target.value }))}
                >
                  <option value="planned">Planned</option>
                  <option value="in_progress">In progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div className="mt-1 flex gap-1 text-xs font-medium text-amber">
                {order.status !== "cancelled" && (
                  <button
                    type="button" disabled={busy} aria-label={`Edit ${item.title}`}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 hover:bg-amber/10"
                    onClick={() => setEditing({ id: item.id, title: item.title, dueDate: item.dueAt ? dhakaDate(item.dueAt) : "", note: item.note ?? "" })}
                  >
                    <Pencil aria-hidden="true" className="size-3.5" /> Edit
                  </button>
                )}
                {index > 0 && (
                  <button type="button" disabled={busy} className="min-h-11 rounded-lg px-2 hover:bg-amber/10" onClick={() => void perform(async () => {
                    await request(`${base}/milestones/${item.id}`, "PATCH", { sortOrder: index - 1 });
                    await request(`${base}/milestones/${order.milestones[index - 1]!.id}`, "PATCH", { sortOrder: index });
                  })}>Move up</button>
                )}
                {index < order.milestones.length - 1 && (
                  <button type="button" disabled={busy} className="min-h-11 rounded-lg px-2 hover:bg-amber/10" onClick={() => void perform(async () => {
                    await request(`${base}/milestones/${item.id}`, "PATCH", { sortOrder: index + 1 });
                    await request(`${base}/milestones/${order.milestones[index + 1]!.id}`, "PATCH", { sortOrder: index });
                  })}>Move down</button>
                )}
              </div>
              </>
              )}
            </div>
          ))}
        </div>
        {order.status !== "cancelled" && (
          <form
            className="mt-3 grid gap-2 rounded-xl border border-dashed border-cream/15 p-3"
            onSubmit={(event) => {
              event.preventDefault();
              void perform(async () => {
                await request(`${base}/milestones`, "POST", { title: milestone.title, dueAt: milestone.dueDate ? `${milestone.dueDate}T00:00:00+06:00` : null, note: milestone.note || null });
                setMilestone({ title: "", dueDate: "", note: "" });
              }, "Milestone added");
            }}
          >
            <input aria-label="Milestone title" required placeholder="New milestone" className={compactInput} value={milestone.title} onChange={(event) => setMilestone({ ...milestone, title: event.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input aria-label="Milestone due date" type="date" className={compactInput} value={milestone.dueDate} onChange={(event) => setMilestone({ ...milestone, dueDate: event.target.value })} />
              <input aria-label="Milestone note" placeholder="Note (optional)" className={compactInput} value={milestone.note} onChange={(event) => setMilestone({ ...milestone, note: event.target.value })} />
            </div>
            <button type="submit" disabled={busy} className={`${adminButtonGhost} min-h-10`}>Add milestone</button>
          </form>
        )}
      </Section>

      <Section title="Payments">
        {order.payments.length === 0 && <p className="text-cream/55">No payments recorded yet.</p>}
        <div className="space-y-2">
          {order.payments.map((item) => (
            <div key={item.id} className={`rounded-xl border p-3 ${item.voidedAt ? "border-cream/10 opacity-60" : "border-amber/20"}`}>
              <div className="flex items-center justify-between gap-3">
                <strong className={`text-base tabular-nums ${item.voidedAt ? "text-cream/60 line-through" : "text-cream"}`}>{money(item.amount)}</strong>
                <span className="text-xs text-cream/65">{item.method === "bank" ? "Bank transfer" : "Mobile payment"}</span>
              </div>
              <p className="mt-1 text-xs text-cream/55">{dateTime(item.receivedAt)} · Ref {item.reference}</p>
              {item.note && <p className="mt-1 text-cream/75">{item.note}</p>}
              {item.voidedAt ? (
                <p className="mt-1 text-xs text-[#ee9a9a]">Voided: {item.voidReason}</p>
              ) : (
                <button type="button" onClick={() => { setVoidingId(item.id); setVoidReason(""); }} className="mt-1 min-h-11 text-xs font-medium text-amber hover:underline">Void incorrect entry</button>
              )}
              {voidingId === item.id && (
                <form
                  className="mt-1 flex gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void perform(async () => { await request(`${base}/payments/${item.id}/void`, "POST", { reason: voidReason }); setVoidingId(null); }, "Payment voided");
                  }}
                >
                  <input aria-label="Reason for voiding the payment" required minLength={3} className={compactInput} placeholder="Reason" value={voidReason} onChange={(event) => setVoidReason(event.target.value)} />
                  <button type="submit" disabled={busy} className={`${adminButton} min-h-10 px-4`}>Void</button>
                </form>
              )}
            </div>
          ))}
        </div>

        {order.status !== "cancelled" && due > 0 && (
          <div className="mt-3">
            <PaymentForm
              id="order-payment"
              orderId={order.id}
              due={order.due}
              onRecorded={async () => { await refresh().catch(() => undefined); onNotify("success", "Payment recorded"); }}
            />
          </div>
        )}
      </Section>

      {error && <p role="alert" className="rounded-xl border border-[#e07a7a]/30 bg-[#e07a7a]/10 p-3 text-[#ee9a9a]">{error}</p>}
    </div>
  );
}
