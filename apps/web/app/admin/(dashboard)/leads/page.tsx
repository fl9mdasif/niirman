import { CalendarClock } from "lucide-react";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { LeadsTable, type OrderLead } from "./LeadsTable";

// Always fetches fresh from apps/api (cache: "no-store") — not meant to be instant-navigable.
export const instant = false;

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
        ) : (
          <LeadsTable initialLeads={leads} />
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
