import { CalendarClock } from "lucide-react";
import { adminApi, AdminApiError } from "@/lib/admin-api";

type OrderLead = {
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

export default async function AdminLeadsPage() {
  let leads: OrderLead[] = [];
  let error: string | null = null;
  try {
    leads = await adminApi<OrderLead[]>("/admin/leads");
  } catch (e) {
    error = e instanceof AdminApiError ? e.message : "Could not load leads";
  }

  const calConnected = Boolean(process.env.CAL_API_KEY);

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <div>
        <h1 className="font-display text-3xl text-cream">Leads</h1>
        <p className="mt-1.5 text-sm text-cream/70">People who asked to order materials from the homepage.</p>

        {error ? (
          <p role="alert" className="mt-6 rounded-xl border border-amber/30 bg-amber/10 p-4 text-sm text-amber">
            {error}
          </p>
        ) : leads.length === 0 ? (
          <p className="mt-10 text-center text-sm text-cream/60">No order requests yet.</p>
        ) : (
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h2 className="font-display text-xl text-cream">Consultation bookings (Cal.com)</h2>
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-cream/10 bg-glass p-5 text-sm text-cream/75">
          <CalendarClock aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber" strokeWidth={1.8} />
          {calConnected ? (
            <p>Cal.com is connected, but pulling the booking list isn&apos;t built yet.</p>
          ) : (
            <p>
              Not connected yet. Add <code className="rounded bg-cream/10 px-1.5 py-0.5">CAL_API_KEY</code> to
              apps/web/.env.local once there is a real Cal.com account, and this will list consultation bookings
              alongside the order leads above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
