"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { ToastHost, useToast } from "../Toast";

export type OrderLead = {
  id: string;
  productName: string;
  fullName: string;
  phone: string;
  whatsapp: string | null;
  district: string;
  address: string;
  quantity: number;
  unit: string;
  preferredDate: string | null;
  note: string | null;
  createdAt: string;
};

async function parseError(response: Response) {
  const body = await response.json().catch(() => null);
  return (body && typeof body === "object" && "error" in body && String(body.error)) || "Something went wrong";
}

export function LeadsTable({ initialLeads }: { initialLeads: OrderLead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [deleting, setDeleting] = useState<string | null>(null);
  const { toasts, notify, dismiss } = useToast();

  async function handleDelete(lead: OrderLead) {
    if (!confirm(`Delete the order request from "${lead.fullName}"? This can't be undone.`)) return;
    setDeleting(lead.id);
    try {
      const response = await fetch(`/api/admin/leads/${lead.id}`, { method: "DELETE" });
      if (response.ok || response.status === 404) {
        setLeads((list) => list.filter((l) => l.id !== lead.id));
        notify("success", `The order request from "${lead.fullName}" was deleted.`);
      } else {
        notify("error", `Could not delete the order request. ${await parseError(response)}`);
      }
    } catch {
      notify("error", "Could not reach the server. Check your connection and try again.");
    } finally {
      setDeleting(null);
    }
  }

  const toastHost = <ToastHost toasts={toasts} onDismiss={dismiss} />;

  if (leads.length === 0) {
    return (
      <>
        <p className="mt-10 text-center text-sm text-cream/60">No order requests yet.</p>
        {toastHost}
      </>
    );
  }

  return (
    <>
    <div className="mt-6 overflow-x-auto rounded-2xl border border-cream/10">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-cream/10 text-xs text-cream/60 uppercase">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Phone</th>
            <th className="px-4 py-3 font-medium">Product</th>
            <th className="px-4 py-3 font-medium">Quantity</th>
            <th className="px-4 py-3 font-medium">District</th>
            <th className="px-4 py-3 font-medium">When</th>
            <th className="px-4 py-3 font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id} className="border-b border-cream/5 last:border-0 odd:bg-cream/[0.02]">
              <td className="px-4 py-3 font-medium text-cream">{lead.fullName}</td>
              <td className="px-4 py-3 text-cream/80">
                <a href={`tel:${lead.phone}`} className="hover:text-amber">
                  {lead.phone}
                </a>
              </td>
              <td className="px-4 py-3 text-cream/80">{lead.productName}</td>
              <td className="px-4 py-3 text-cream/80">
                {lead.quantity} {lead.unit}
              </td>
              <td className="px-4 py-3 text-cream/80">{lead.district}</td>
              <td className="px-4 py-3 text-cream/60">{new Date(lead.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(lead)}
                    disabled={deleting === lead.id}
                    aria-label={`Delete the order request from ${lead.fullName}`}
                    className="grid size-9 place-items-center rounded-lg text-cream/70 hover:bg-amber/15 hover:text-amber disabled:opacity-50"
                  >
                    <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.8} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {toastHost}
    </>
  );
}
