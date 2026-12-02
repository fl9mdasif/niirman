"use client";

import { useState, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Drawer } from "@/components/admin/Drawer";
import { money } from "@/components/admin/format";
import { adminButton, adminButtonGhost, adminInput, adminLabel, categoryColor, categoryLabel } from "@/components/admin/ui";
import type { OrderFormData, PaymentMethod, SalesCategory, SalesOrder } from "@/lib/sales-types";

const dhakaToday = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const blankItem = () => ({ description: "", productId: "", quantity: "1", unit: "item", unitPrice: "" });

export const blankOrder = (): OrderFormData => ({
  category: "material", customerName: "", phone: "", email: "", address: "", notes: "",
  orderDate: dhakaToday(), items: [blankItem()], serviceTitle: "", budget: "",
});

type Advance = { amount: string; date: string; method: PaymentMethod; reference: string };
type Errors = Record<string, string>;

/**
 * The web proxy flattens the API's validation issues into one line ("path: message; path: message").
 * Pull the per-field messages back out so they can sit next to their inputs.
 */
function splitErrors(message: string) {
  const fields: Errors = {};
  const general: string[] = [];
  for (const part of message.split("; ")) {
    const match = part.match(/^([A-Za-z][\w.]*): (.+)$/);
    if (match) fields[match[1]!] ??= match[2]!;
    else general.push(part);
  }
  return { fields, general: general.join(". ") };
}

const positive = (value: string) => Number(value) > 0;

function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-4">
      <h3 className="font-display text-lg text-cream">{children}</h3>
      {hint && <p className="mt-0.5 text-xs text-cream/55">{hint}</p>}
    </div>
  );
}

function Field({ id, label, error, hint, className = "", children }: {
  id: string; label: string; error?: string; hint?: string; className?: string; children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className={adminLabel}>{label}</label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-cream/50">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs text-[#ee9a9a]">{error}</p>}
    </div>
  );
}

export function OrderForm({ mode, initial, orderId, paid = 0, moneyLocked = false, onSaved, onClose, onNotify }: {
  mode: "create" | "edit";
  initial: OrderFormData;
  orderId?: string;
  /** Edit mode: money already received, which the budget may not go below. */
  paid?: number;
  /** A completed or cancelled order: category, items and budget stay as they were. */
  moneyLocked?: boolean;
  onSaved: (order: SalesOrder) => void;
  onClose: () => void;
  onNotify: (kind: "success" | "error", message: string) => void;
}) {
  const [value, setValue] = useState(initial);
  const [advance, setAdvance] = useState<Advance>({ amount: "", date: dhakaToday(), method: "bank", reference: "" });
  const [requestId] = useState(() => crypto.randomUUID());
  const [errors, setErrors] = useState<Errors>({});
  const [general, setGeneral] = useState("");
  const [busy, setBusy] = useState(false);

  const isMaterial = value.category === "material";
  const set = (patch: Partial<OrderFormData>) => setValue((current) => ({ ...current, ...patch }));
  const setItem = (index: number, patch: Partial<OrderFormData["items"][number]>) =>
    setValue((current) => ({ ...current, items: current.items.map((item, position) => (position === index ? { ...item, ...patch } : item)) }));

  const total = isMaterial
    ? value.items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0)
    : Number(value.budget || 0);
  const advanceAmount = mode === "create" ? Number(advance.amount || 0) : 0;
  const received = mode === "create" ? advanceAmount : paid;
  const due = Math.max(0, total - received);
  const itemsError = Object.entries(errors).find(([key]) => key === "items")?.[1];

  const aria = (name: string) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `order-${name.replace(".", "-")}-error` : undefined,
  });

  function validate() {
    const found: Errors = {};
    if (value.customerName.trim().length < 2) found.customerName = "Enter the customer's name";
    if (!value.phone.trim() && !value.email.trim()) found.phone = "Phone or email is required";
    if (isMaterial) {
      value.items.forEach((item, index) => {
        if (!item.description.trim()) found[`items.${index}.description`] = "Describe the item";
        if (!positive(item.quantity)) found[`items.${index}.quantity`] = "Quantity must be above zero";
        if (!item.unit.trim()) found[`items.${index}.unit`] = "Enter a unit";
        if (item.unitPrice === "" || Number(item.unitPrice) < 0) found[`items.${index}.unitPrice`] = "Enter a price";
      });
      if (Object.keys(found).some((key) => key.startsWith("items."))) found.items = "Complete every item row";
      else if (total <= 0) found.items = "Set a price so the total is above zero";
    } else {
      if (!value.serviceTitle.trim()) found.serviceTitle = "Enter the service title";
      if (!positive(value.budget)) found.budget = "Enter the agreed budget";
    }
    if (mode === "edit" && total > 0 && total < paid) found[isMaterial ? "items" : "budget"] = `Cannot be lower than the ${money(paid)} already received`;
    if (mode === "create" && advanceAmount > 0) {
      if (!advance.reference.trim()) found["advance.reference"] = "Enter the transaction reference";
      if (total > 0 && advanceAmount > total) found["advance.amount"] = "The advance cannot be more than the budget";
    }
    return found;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) { setGeneral("Check the highlighted fields."); return; }

    const common = {
      category: value.category,
      customerName: value.customerName.trim(),
      phone: value.phone.trim() || null,
      email: value.email.trim() || null,
      address: value.address.trim() || null,
      notes: value.notes.trim() || null,
      orderedAt: `${value.orderDate}T00:00:00+06:00`,
    };
    const lines = isMaterial
      ? { items: value.items.map((item) => ({
          description: item.description.trim(), productId: item.productId || null,
          quantity: item.quantity, unit: item.unit.trim(), unitPrice: item.unitPrice,
        })) }
      : { items: [], serviceTitle: value.serviceTitle.trim(), budget: value.budget };
    const payload = mode === "edit"
      ? { ...common, ...lines }
      : {
          ...common, ...lines, requestId, source: value.source ?? null,
          advance: advanceAmount > 0
            ? { amount: advance.amount, receivedAt: `${advance.date}T00:00:00+06:00`, method: advance.method, reference: advance.reference.trim() }
            : null,
        };

    setBusy(true); setGeneral("");
    try {
      const response = await fetch(mode === "edit" ? `/api/admin/sales/orders/${orderId}` : "/api/admin/sales/orders", {
        method: mode === "edit" ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        const parsed = splitErrors(result?.error ?? "Could not save the order");
        setErrors(parsed.fields);
        const message = parsed.general || (Object.keys(parsed.fields).length ? "Check the highlighted fields." : "Could not save the order");
        setGeneral(message);
        onNotify("error", message);
        return;
      }
      onNotify("success", mode === "edit" ? "Order updated" : "Order saved");
      onSaved(result as SalesOrder);
    } catch {
      setGeneral("Network error. Nothing was saved.");
      onNotify("error", "Network error. Nothing was saved.");
    } finally { setBusy(false); }
  }

  const stat = (label: string, amount: number, accent = false) => (
    <div className="rounded-xl bg-cream/5 px-3 py-2 text-center">
      <p className="text-[11px] tracking-wide text-cream/55 uppercase">{label}</p>
      <p className={`mt-0.5 text-sm font-semibold tabular-nums ${accent ? "text-amber" : "text-cream"}`}>{money(amount)}</p>
    </div>
  );

  const saveLabel = mode === "edit" ? "Save changes" : advanceAmount > 0 ? "Save & confirm" : "Save as draft";

  return (
    <Drawer
      open
      onClose={onClose}
      title={mode === "edit" ? "Edit order" : "Add order"}
      subtitle={value.source ? "Created from a lead. The lead's date stays on the order." : "Prices are in BDT."}
      footer={
        <div className="space-y-3">
          {mode === "edit" && (
            <p className="text-xs text-cream/55">
              {money(paid)} received so far. To record a new payment, use <strong className="font-medium text-cream/75">Add payment</strong> on the order.
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {stat(isMaterial ? "Total" : "Budget", total)}
            {stat(mode === "create" ? "Advance" : "Received", received)}
            {stat("Due", due, true)}
          </div>
          {general && <p role="alert" className="text-sm text-[#ee9a9a]">{general}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className={`${adminButtonGhost} flex-1`}>Cancel</button>
            <button type="submit" form="order-form" disabled={busy} className={`${adminButton} flex-1`}>{busy ? "Saving…" : saveLabel}</button>
          </div>
        </div>
      }
    >
      <form id="order-form" noValidate onSubmit={submit} className="space-y-8">
        {moneyLocked && (
          <p className="rounded-xl border border-cream/15 bg-cream/5 p-3 text-sm text-cream/75">
            This order is finished, so its category, items and budget are fixed. You can still correct the customer details, date and notes.
          </p>
        )}
        <section>
          <SectionTitle>Category</SectionTitle>
          <fieldset disabled={moneyLocked} className={`min-w-0 ${moneyLocked ? "opacity-50" : ""}`}>
          <div role="radiogroup" aria-label="Order category" className="grid grid-cols-3 gap-2">
            {(["material", "design", "construction"] as SalesCategory[]).map((category) => (
              <label key={category} className="relative cursor-pointer">
                <input
                  type="radio" name="category" value={category} checked={value.category === category}
                  onChange={() => set({ category })} className="peer sr-only"
                />
                <span className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-cream/15 px-2 text-sm font-medium text-cream/75 transition-colors duration-200 hover:border-cream/30 peer-checked:border-amber peer-checked:bg-amber/15 peer-checked:text-amber peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber">
                  <span aria-hidden="true" className="size-2 rounded-full" style={{ background: categoryColor[category] }} />
                  {categoryLabel[category]}
                </span>
              </label>
            ))}
          </div>
          </fieldset>
          <Field id="order-date" label="Order date" className="mt-4 sm:max-w-48">
            <input id="order-date" type="date" required className={adminInput} value={value.orderDate} onChange={(event) => set({ orderDate: event.target.value })} />
          </Field>
        </section>

        <section className="border-t border-cream/10 pt-7">
          <SectionTitle hint="Phone or email is required.">Customer</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="order-customerName" label="Name" error={errors.customerName}>
              <input id="order-customerName" className={adminInput} value={value.customerName} onChange={(event) => set({ customerName: event.target.value })} {...aria("customerName")} />
            </Field>
            <Field id="order-phone" label="Phone" error={errors.phone}>
              <input id="order-phone" type="tel" className={adminInput} value={value.phone} onChange={(event) => set({ phone: event.target.value })} {...aria("phone")} />
            </Field>
            <Field id="order-email" label="Email" error={errors.email}>
              <input id="order-email" type="email" className={adminInput} value={value.email} onChange={(event) => set({ email: event.target.value })} {...aria("email")} />
            </Field>
            <Field id="order-address" label="Address" error={errors.address}>
              <input id="order-address" className={adminInput} value={value.address} onChange={(event) => set({ address: event.target.value })} />
            </Field>
          </div>
        </section>

        {isMaterial ? (
          <section className="border-t border-cream/10 pt-7">
            <fieldset disabled={moneyLocked} className={`min-w-0 ${moneyLocked ? "opacity-50" : ""}`}>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h3 className="font-display text-lg text-cream">Items</h3>
                <p className="mt-0.5 text-xs text-cream/55">Each row is quantity × unit price.</p>
              </div>
              <button type="button" onClick={() => set({ items: [...value.items, blankItem()] })} className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-amber hover:bg-amber/10">
                <Plus aria-hidden="true" className="size-4" /> Add item
              </button>
            </div>
            <div className="space-y-3">
              {value.items.map((item, index) => {
                const bad = (field: string) => errors[`items.${index}.${field}`] ? true : undefined;
                return (
                  <div key={index} className="rounded-xl border border-cream/10 bg-cream/[0.03] p-3">
                    <div className="flex gap-2">
                      <input aria-label={`Item ${index + 1} description`} aria-invalid={bad("description")} placeholder="Description" className={adminInput} value={item.description} onChange={(event) => setItem(index, { description: event.target.value })} />
                      <button
                        type="button" aria-label={`Remove item ${index + 1}`} disabled={value.items.length === 1}
                        onClick={() => set({ items: value.items.filter((_, position) => position !== index) })}
                        className="grid size-11 shrink-0 place-items-center rounded-xl text-cream/55 transition-colors hover:bg-cream/10 hover:text-[#ee9a9a] disabled:opacity-30"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      <input aria-label={`Item ${index + 1} quantity`} aria-invalid={bad("quantity")} inputMode="decimal" type="number" min="0" step="0.001" placeholder="Qty" className={adminInput} value={item.quantity} onChange={(event) => setItem(index, { quantity: event.target.value })} />
                      <input aria-label={`Item ${index + 1} unit`} aria-invalid={bad("unit")} placeholder="Unit" className={adminInput} value={item.unit} onChange={(event) => setItem(index, { unit: event.target.value })} />
                      <input aria-label={`Item ${index + 1} unit price in BDT`} aria-invalid={bad("unitPrice")} inputMode="decimal" type="number" min="0" step="0.01" placeholder="Unit price" className={adminInput} value={item.unitPrice} onChange={(event) => setItem(index, { unitPrice: event.target.value })} />
                    </div>
                    <p className="mt-2 text-right text-xs text-cream/55 tabular-nums">
                      Subtotal {money(Number(item.quantity || 0) * Number(item.unitPrice || 0))}
                    </p>
                  </div>
                );
              })}
            </div>
            {itemsError && <p className="mt-2 text-xs text-[#ee9a9a]">{itemsError}</p>}
            </fieldset>
            <Field id="order-notes" label="Notes" className="mt-5">
              <textarea id="order-notes" rows={3} className={`${adminInput} py-3`} value={value.notes} onChange={(event) => set({ notes: event.target.value })} />
            </Field>
          </section>
        ) : (
          <section className="border-t border-cream/10 pt-7">
            <SectionTitle hint="One agreed price for the whole service. No item list needed.">Service</SectionTitle>
            <div className="space-y-4">
              <Field id="order-serviceTitle" label="Service title" error={errors.serviceTitle}>
                <input id="order-serviceTitle" disabled={moneyLocked} placeholder={value.category === "design" ? "e.g. Architectural design for a 5-storey building" : "e.g. Structure and finishing"} className={adminInput} value={value.serviceTitle} onChange={(event) => set({ serviceTitle: event.target.value })} {...aria("serviceTitle")} />
              </Field>
              <Field id="order-notes" label="Scope / notes">
                <textarea id="order-notes" rows={4} className={`${adminInput} py-3`} value={value.notes} onChange={(event) => set({ notes: event.target.value })} />
              </Field>
              <Field id="order-budget" label="Budget (BDT)" error={errors.budget} className="sm:max-w-60">
                <input id="order-budget" disabled={moneyLocked} type="number" inputMode="decimal" min="0" step="0.01" className={adminInput} value={value.budget} onChange={(event) => set({ budget: event.target.value })} {...aria("budget")} />
              </Field>
            </div>
          </section>
        )}

        {mode === "create" && (
          <section className="border-t border-cream/10 pt-7">
            <SectionTitle hint="Optional. Entering an advance confirms the order straight away.">Advance received</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="order-advance-amount" label="Amount (BDT)" error={errors["advance.amount"]}>
                <input id="order-advance-amount" type="number" inputMode="decimal" min="0" step="0.01" className={adminInput} value={advance.amount} onChange={(event) => setAdvance({ ...advance, amount: event.target.value })} {...aria("advance.amount")} />
              </Field>
              <Field id="order-advance-date" label="Received on">
                <input id="order-advance-date" type="date" className={adminInput} value={advance.date} onChange={(event) => setAdvance({ ...advance, date: event.target.value })} />
              </Field>
              <Field id="order-advance-method" label="Method">
                <select id="order-advance-method" className={adminInput} value={advance.method} onChange={(event) => setAdvance({ ...advance, method: event.target.value as PaymentMethod })}>
                  <option className="bg-ink" value="bank">Bank transfer</option>
                  <option className="bg-ink" value="mobile">Mobile payment</option>
                </select>
              </Field>
              <Field id="order-advance-reference" label="Transaction reference" error={errors["advance.reference"]}>
                <input id="order-advance-reference" className={adminInput} value={advance.reference} onChange={(event) => setAdvance({ ...advance, reference: event.target.value })} {...aria("advance.reference")} />
              </Field>
            </div>
            <p className="mt-4 text-sm text-cream/70 tabular-nums">
              {money(total)} budget − {money(advanceAmount)} advance = <strong className="text-amber">{money(due)} due</strong>
            </p>
          </section>
        )}
      </form>
    </Drawer>
  );
}
