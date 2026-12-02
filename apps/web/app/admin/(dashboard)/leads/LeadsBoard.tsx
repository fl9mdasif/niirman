"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Trash2 } from "lucide-react";
import { Drawer } from "@/components/admin/Drawer";
import { dateTime, shortDate } from "@/components/admin/format";
import { StatusBadge, orderStatusLabel } from "@/components/admin/StatusBadge";
import { adminButton, adminButtonGhost } from "@/components/admin/ui";
import { ToastHost, useToast } from "../Toast";
import { leadKindLabel, leadKindTone, leadStatus, type LeadRow } from "./lead-rows";

const sourceLabel = { orderLead: "Buy Now request", inquiryLead: "Contact message", calBooking: "Meeting booking" } as const;

/** Keeps `?lead=` in the address bar in step with the open drawer, without reloading the page. */
function syncUrl(key: string | null) {
  const url = new URL(window.location.href);
  if (key) url.searchParams.set("lead", key);
  else url.searchParams.delete("lead");
  window.history.replaceState(null, "", url);
}

function DetailSection({ title, rows }: LeadRow["sections"][number]) {
  return (
    <section className="border-b border-cream/10 py-5 first:pt-0 last:border-0">
      <h3 className="text-xs font-semibold tracking-widest text-amber/90 uppercase">{title}</h3>
      <dl className="mt-3 space-y-3">
        {rows.map((row) => (
          <div key={row.label} className={row.block ? "" : "grid grid-cols-[7.5rem_1fr] gap-x-4"}>
            <dt className="text-sm text-cream/55">{row.label}</dt>
            {row.block ? (
              <dd className="mt-1.5 rounded-xl bg-cream/5 px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap text-cream/90">{row.value}</dd>
            ) : (
              <dd className="min-w-0 text-sm break-words text-cream">
                {row.href ? <a href={row.href} className="text-amber hover:underline">{row.value}</a> : row.value}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}

export function LeadsBoard({ rows: initialRows, extra, initialKey, emptyText }: {
  rows: LeadRow[];
  extra: LeadRow | null;
  initialKey: string | null;
  emptyText: string;
}) {
  const [rows, setRows] = useState(initialRows);
  const [key, setKey] = useState(initialKey);
  const [deleting, setDeleting] = useState(false);
  const { toasts, notify, dismiss } = useToast();

  const selected = key ? (rows.find((row) => row.key === key) ?? (extra?.key === key ? extra : null)) : null;

  function open(next: LeadRow) {
    setKey(next.key);
    syncUrl(next.key);
  }

  function close() {
    setKey(null);
    syncUrl(null);
  }

  async function remove(lead: LeadRow) {
    if (lead.kind !== "orderLead" || lead.orders.length) return;
    if (!confirm(`Delete the order request from "${lead.name}"? This can't be undone.`)) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/leads/${lead.id}`, { method: "DELETE" });
      if (!response.ok && response.status !== 404) throw new Error((await response.json().catch(() => null))?.error ?? "Could not delete lead");
      setRows((current) => current.filter((row) => row.key !== lead.key));
      close();
      notify("success", `The request from "${lead.name}" was deleted.`);
    } catch (error) {
      notify("error", error instanceof Error ? error.message : "Could not delete lead");
    } finally { setDeleting(false); }
  }

  const canDelete = selected?.kind === "orderLead" && selected.orders.length === 0;

  return (
    <>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-cream/15 px-6 py-12 text-center text-sm text-cream/60">{emptyText}</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cream/10 bg-glass">
          <div
            aria-hidden="true"
            className="hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1.6fr)_6.5rem_9rem_6.5rem_1rem] gap-4 border-b border-cream/10 px-5 py-3 text-xs font-medium tracking-wide text-cream/50 uppercase md:grid"
          >
            <span>Contact</span><span>Request</span><span>Source</span><span>Status</span><span>Received</span><span />
          </div>
          <ul>
            {rows.map((row) => {
              const status = leadStatus(row.orders);
              return (
                <li key={row.key} className="border-b border-cream/5 last:border-0">
                  <button
                    type="button"
                    onClick={() => open(row)}
                    aria-label={`Open ${leadKindLabel[row.kind]} lead from ${row.name}`}
                    className="group grid w-full cursor-pointer gap-x-4 gap-y-2 px-5 py-4 text-left transition-colors duration-150 hover:bg-cream/[0.04] md:min-h-16 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.6fr)_6.5rem_9rem_6.5rem_1rem] md:items-center"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-cream">{row.name}</span>
                      {row.contact && <span className="block truncate text-xs text-cream/55">{row.contact}</span>}
                    </span>
                    <span className="min-w-0 truncate text-sm text-cream/75">{row.summary}</span>
                    <span className="flex flex-wrap items-center gap-1.5 md:contents">
                      <span><StatusBadge tone={leadKindTone[row.kind]}>{leadKindLabel[row.kind]}</StatusBadge></span>
                      <span className="flex flex-wrap gap-1.5">
                        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                        {row.flag && <StatusBadge tone="danger">{row.flag}</StatusBadge>}
                      </span>
                    </span>
                    <span className="text-xs text-cream/55 tabular-nums">{shortDate(row.receivedAt)}</span>
                    <ChevronRight aria-hidden="true" className="hidden size-4 text-cream/30 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-amber motion-reduce:transition-none md:block" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <Drawer
        open={!!selected}
        onClose={close}
        title={selected?.name ?? ""}
        subtitle={selected ? `${sourceLabel[selected.kind]} · Received ${dateTime(selected.receivedAt)}` : undefined}
        footer={selected && (
          <div className="space-y-3">
            {selected.orders.length > 0 && (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cream/60">
                <span>Linked:</span>
                {selected.orders.map((order) => (
                  <Link key={order.id} href={`/admin/orders?order=${encodeURIComponent(order.id)}`} className="inline-flex min-h-8 items-center gap-1 text-amber hover:underline">
                    {order.number} · {orderStatusLabel[order.status as keyof typeof orderStatusLabel] ?? order.status}
                    <ArrowUpRight aria-hidden="true" className="size-3" />
                  </Link>
                ))}
              </p>
            )}
            <div className="flex flex-wrap gap-2.5">
              <Link
                href={`/admin/orders?sourceKind=${selected.kind}&sourceId=${encodeURIComponent(selected.id)}`}
                className={`${adminButton} flex-1`}
              >
                Create order
              </Link>
              {canDelete && (
                <button type="button" onClick={() => remove(selected)} disabled={deleting} aria-label={`Delete request from ${selected.name}`} className={adminButtonGhost}>
                  <Trash2 aria-hidden="true" className="size-4" />
                  Delete
                </button>
              )}
            </div>
          </div>
        )}
      >
        {selected && (
          <>
            <div className="mb-5 flex flex-wrap gap-1.5">
              <StatusBadge tone={leadKindTone[selected.kind]}>{leadKindLabel[selected.kind]}</StatusBadge>
              <StatusBadge tone={leadStatus(selected.orders).tone}>{leadStatus(selected.orders).label}</StatusBadge>
              {selected.flag && <StatusBadge tone="danger">{selected.flag}</StatusBadge>}
            </div>
            {selected.sections.map((section) => <DetailSection key={section.title} {...section} />)}
          </>
        )}
      </Drawer>
      <ToastHost toasts={toasts} onDismiss={dismiss} />
    </>
  );
}
