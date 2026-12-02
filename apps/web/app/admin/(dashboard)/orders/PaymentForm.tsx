"use client";

import { useState } from "react";
import { money } from "@/components/admin/format";
import { adminButton, adminInput } from "@/components/admin/ui";
import type { PaymentMethod } from "@/lib/sales-types";
import { request } from "./request";

const input = `${adminInput} min-h-10`;
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const blank = () => ({ amount: "", receivedDate: today(), method: "bank" as PaymentMethod, reference: "", note: "" });

/**
 * Records money received against one order. Used in the order panel and in the quick "Add payment"
 * panel, so both behave the same. Partial payments are fine; more than the balance is not.
 */
export function PaymentForm({ id, orderId, due, onRecorded }: {
  id: string;
  orderId: string;
  /** What is still owed, as the API's decimal string. */
  due: string;
  onRecorded: () => void | Promise<void>;
}) {
  const [value, setValue] = useState(blank);
  // One key per attempt: if a save is retried after a dropped connection, the server will not record it twice.
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<typeof value>) => setValue((current) => ({ ...current, ...patch }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const amount = Number(value.amount);
    if (!(amount > 0)) return setError("Enter the amount you received.");
    if (amount > Number(due)) return setError(`That is more than the ${money(due)} still due.`);
    if (!value.reference.trim()) return setError("Enter the bank or mobile transaction reference.");

    setBusy(true);
    setError(null);
    try {
      await request(`orders/${encodeURIComponent(orderId)}/payments`, "POST", {
        requestId,
        amount: amount.toFixed(2),
        receivedAt: `${value.receivedDate}T00:00:00+06:00`,
        method: value.method,
        reference: value.reference.trim(),
        note: value.note.trim() || null,
      });
      setValue(blank());
      setRequestId(crypto.randomUUID());
      await onRecorded();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not record the payment");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form id={id} onSubmit={submit} noValidate className="grid gap-2 rounded-xl border border-dashed border-cream/15 p-3">
      <p className="text-xs font-medium tracking-wide text-cream/60 uppercase">Record a payment · {money(due)} still due</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="relative">
          <input
            id={`${id}-amount`} aria-label="Received amount in BDT" type="number" inputMode="decimal" min="0.01" max={due} step="0.01"
            placeholder="Amount (BDT)" className={`${input} pr-20`} value={value.amount} onChange={(event) => set({ amount: event.target.value })}
          />
          <button type="button" onClick={() => set({ amount: due })} className="absolute inset-y-0 right-1 my-auto h-8 rounded-md px-2 text-xs font-medium text-amber hover:bg-amber/10">Full due</button>
        </div>
        <input aria-label="Received date" type="date" className={input} value={value.receivedDate} onChange={(event) => set({ receivedDate: event.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select aria-label="Payment method" className={input} value={value.method} onChange={(event) => set({ method: event.target.value as PaymentMethod })}>
          <option className="bg-ink" value="bank">Bank transfer</option>
          <option className="bg-ink" value="mobile">Mobile payment</option>
        </select>
        <input aria-label="Transaction reference" placeholder="Transaction reference" className={input} value={value.reference} onChange={(event) => set({ reference: event.target.value })} />
      </div>
      <input aria-label="Payment note" placeholder="Note (optional)" className={input} value={value.note} onChange={(event) => set({ note: event.target.value })} />
      {error && <p role="alert" className="text-sm text-[#ee9a9a]">{error}</p>}
      <button type="submit" disabled={busy} className={`${adminButton} min-h-10`}>{busy ? "Recording…" : "Record payment"}</button>
    </form>
  );
}
