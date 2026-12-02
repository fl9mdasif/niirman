import Link from "next/link";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import {
  CalBookingsError, getConsultationBooking, getConsultationBookings,
  type ConsultationBooking, type ConsultationBookingsPage,
} from "@/lib/cal-bookings";
import { FilterChips } from "@/components/admin/FilterChips";
import { PageHeader } from "@/components/admin/PageHeader";
import { adminButtonGhost } from "@/components/admin/ui";
import type { FormLead } from "./FormLeads";
import { LeadsBoard } from "./LeadsBoard";
import { calRow, formRow, type CalOrderLink, type LeadRow } from "./lead-rows";

export const instant = false;

const categories = ["all", "buy", "contact", "meeting"] as const;
type Category = (typeof categories)[number];

const emptyText: Record<Category, string> = {
  all: "No leads yet. Contact messages, Buy Now requests and meeting bookings will appear here.",
  buy: "No Buy Now requests yet.",
  contact: "No contact messages yet.",
  meeting: "No meeting bookings yet.",
};

const newest = (a: LeadRow, b: LeadRow) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime();

export default async function AdminLeadsPage({ searchParams }: {
  searchParams: Promise<{ cat?: string; lead?: string; cursor?: string | string[] }>;
}) {
  const params = await searchParams;
  const cat: Category = categories.find((value) => value === params.cat) ?? "all";
  const cursor = cat === "meeting" && typeof params.cursor === "string" && params.cursor.length <= 2048 ? params.cursor : undefined;
  const leadKey = typeof params.lead === "string" ? params.lead.slice(0, 300) : null;
  const notices: string[] = [];

  let formLeads: FormLead[] = [];
  try {
    formLeads = await adminApi<FormLead[]>("/admin/form-leads");
  } catch (cause) {
    notices.push(cause instanceof AdminApiError ? cause.message : "Could not load Buy Now and Contact leads.");
  }

  let latest: ConsultationBookingsPage | null = null;
  let shown: ConsultationBookingsPage | null = null;
  try {
    [latest, shown] = await Promise.all([getConsultationBookings(), cursor ? getConsultationBookings(cursor) : null]);
    shown ??= latest;
  } catch (cause) {
    notices.push(cause instanceof CalBookingsError && cause.kind === "configuration"
      ? "Cal.com is not configured, so meeting bookings are hidden."
      : "Could not reach Cal.com, so meeting bookings are hidden for now.");
  }

  // A deep link to a meeting that is not on the loaded page is fetched on its own.
  let pinned: ConsultationBooking | null = null;
  const pinnedUid = leadKey?.startsWith("calBooking:") ? leadKey.slice("calBooking:".length) : null;
  const loaded = [...(latest?.bookings ?? []), ...(shown?.bookings ?? [])];
  if (pinnedUid && latest && !loaded.some((booking) => booking.uid === pinnedUid)) {
    pinned = await getConsultationBooking(pinnedUid).catch(() => null);
  }

  const uids = [...new Set([...loaded, ...(pinned ? [pinned] : [])].map((booking) => booking.uid))];
  let links: CalOrderLink[] = [];
  if (uids.length) {
    try {
      links = await adminApi<CalOrderLink[]>(`/admin/sales/cal-links?uids=${encodeURIComponent(uids.join(","))}`);
    } catch {
      notices.push("Could not check which meetings already have orders.");
    }
  }

  const formRows = formLeads.map(formRow);
  const latestRows = (latest?.bookings ?? []).map((booking) => calRow(booking, links));
  const shownRows = (shown?.bookings ?? []).map((booking) => calRow(booking, links));
  const buyRows = formRows.filter((row) => row.kind === "orderLead");
  const contactRows = formRows.filter((row) => row.kind === "inquiryLead");

  const list = cat === "buy" ? buyRows
    : cat === "contact" ? contactRows
    : cat === "meeting" ? shownRows
    : [...formRows, ...latestRows].sort(newest);

  const selected = leadKey
    ? [...formRows, ...latestRows, ...shownRows, ...(pinned ? [calRow(pinned, links)] : [])].find((row) => row.key === leadKey) ?? null
    : null;

  const href = (value: Category) => (value === "all" ? "/admin/leads" : `/admin/leads?cat=${value}`);
  const chips = [
    { value: "all" as const, label: "All", count: formRows.length + latestRows.length },
    { value: "buy" as const, label: "Buy Now", count: buyRows.length },
    { value: "contact" as const, label: "Contact", count: contactRows.length },
    { value: "meeting" as const, label: "Meetings", count: latestRows.length },
  ].map((chip) => ({ href: href(chip.value), label: chip.label, count: chip.count, active: chip.value === cat }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Leads" description="Everyone who got in touch — contact messages, Buy Now requests and consultation bookings." />
      <FilterChips label="Lead category" chips={chips} />

      {notices.map((notice) => (
        <p key={notice} role="status" className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-sm text-amber">{notice}</p>
      ))}

      {!(cat === "meeting" && !shown) && (
        <LeadsBoard
          key={`${cat}-${cursor ?? ""}`}
          rows={list}
          extra={selected && !list.some((row) => row.key === selected.key) ? selected : null}
          initialKey={selected?.key ?? null}
          emptyText={cursor ? "No more meeting bookings on this page." : emptyText[cat]}
        />
      )}

      {cat === "meeting" && shown && (cursor || shown.nextCursor) && (
        <div className="flex flex-wrap gap-3">
          {cursor && <Link href="/admin/leads?cat=meeting" className={adminButtonGhost}>Newest meetings</Link>}
          {shown.nextCursor && (
            <Link href={`/admin/leads?cat=meeting&cursor=${encodeURIComponent(shown.nextCursor)}`} className={adminButtonGhost}>Older meetings</Link>
          )}
        </div>
      )}
    </div>
  );
}
