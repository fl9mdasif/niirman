import type { ConsultationBooking } from "@/lib/cal-bookings";
import { dateTime, shortDate } from "@/components/admin/format";
import type { FormLead } from "./FormLeads";

export type LeadKind = "orderLead" | "inquiryLead" | "calBooking";
export type LeadOrder = { id: string; number: string; status: string };
export type CalOrderLink = { id: string; serial: number; number: string; status: string; sourceCalUid: string | null };

/** A label/value line in the drawer. `block` renders long free text in its own readable box. */
export type DetailRow = { label: string; value: string; href?: string; block?: boolean };
export type LeadRow = {
  /** `<kind>:<id|uid>`, the same shape the `lead=` URL parameter uses. */
  key: string;
  kind: LeadKind;
  id: string;
  name: string;
  contact: string;
  summary: string;
  receivedAt: string;
  orders: LeadOrder[];
  flag?: string;
  /** Only what the visitor submitted, already grouped and with empty values removed. */
  sections: { title: string; rows: DetailRow[] }[];
};

const timeOnly = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit" });
const orderNumber = (serial: number) => `NIR-${String(serial).padStart(6, "0")}`;

function compact(sections: { title: string; rows: (DetailRow | null | false)[] }[]) {
  return sections
    .map((section) => ({ title: section.title, rows: section.rows.filter((row): row is DetailRow => !!row && !!row.value.trim()) }))
    .filter((section) => section.rows.length > 0);
}

function niceDate(value: string | null) {
  if (!value) return "";
  return /^\d{4}-\d{2}-\d{2}/.test(value) && !Number.isNaN(Date.parse(value)) ? shortDate(value) : value;
}

export function formRow(lead: FormLead): LeadRow {
  const orders = lead.orders.map((order) => ({ id: order.id, number: orderNumber(order.serial), status: order.status }));
  const base = { key: `${lead.kind}:${lead.id}`, id: lead.id, name: lead.fullName, receivedAt: lead.createdAt, orders };

  if (lead.kind === "orderLead") {
    return {
      ...base,
      kind: "orderLead",
      contact: lead.phone,
      summary: `${lead.productName} · ${lead.quantity} ${lead.unit}`,
      sections: compact([
        { title: "Customer", rows: [
          { label: "Name", value: lead.fullName },
          { label: "Phone", value: lead.phone, href: `tel:${lead.phone}` },
          !!lead.whatsapp && { label: "WhatsApp", value: lead.whatsapp, href: `https://wa.me/${lead.whatsapp.replace(/\D/g, "")}` },
        ] },
        { title: "Request", rows: [
          { label: "Product", value: lead.productName },
          { label: "Quantity", value: `${lead.quantity} ${lead.unit}` },
          { label: "Preferred date", value: niceDate(lead.preferredDate) },
        ] },
        { title: "Delivery", rows: [
          { label: "District", value: lead.district },
          { label: "Address", value: lead.address },
        ] },
        { title: "Note", rows: [{ label: "Note", value: lead.note ?? "", block: true }] },
      ]),
    };
  }

  return {
    ...base,
    kind: "inquiryLead",
    contact: lead.email || lead.phone,
    summary: lead.subject,
    sections: compact([
      { title: "Contact", rows: [
        { label: "Name", value: lead.fullName },
        { label: "Phone", value: lead.phone, href: `tel:${lead.phone}` },
        !!lead.email && { label: "Email", value: lead.email, href: `mailto:${lead.email}` },
      ] },
      { title: "Message", rows: [
        { label: "Subject", value: lead.subject },
        { label: "Message", value: lead.message, block: true },
      ] },
    ]),
  };
}

/** Answers already shown as the attendee's name/email/phone are not repeated as "booking answers". */
const duplicatedAnswers = new Set(["name", "email", "phone", "attendeephonenumber", "guests", "location"]);

function answerText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.map(answerText).filter(Boolean).join(", ");
  if (typeof value === "object" && "value" in value) return answerText((value as { value: unknown }).value);
  return JSON.stringify(value);
}

function humanise(key: string) {
  const words = key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function calRow(booking: ConsultationBooking, links: CalOrderLink[]): LeadRow {
  const [first, ...others] = booking.attendees;
  const answers = Object.entries(booking.bookingFieldsResponses)
    .filter(([key]) => !duplicatedAnswers.has(key.toLowerCase()))
    .map(([key, value]): DetailRow => {
      const text = answerText(value);
      return { label: humanise(key), value: text, block: text.length > 60 || text.includes("\n") };
    });

  return {
    key: `calBooking:${booking.uid}`,
    kind: "calBooking",
    id: booking.uid,
    name: booking.attendees.map((guest) => guest.name).join(", ") || "Guest",
    contact: first?.email || first?.phoneNumber || "",
    summary: dateTime(booking.start),
    receivedAt: booking.createdAt ?? booking.start,
    orders: links
      .filter((order) => order.sourceCalUid === booking.uid)
      .map((order) => ({ id: order.id, number: order.number, status: order.status })),
    flag: booking.status.toLowerCase().includes("cancel") ? "Cancelled" : undefined,
    sections: compact([
      { title: "Attendee", rows: first ? [
        { label: "Name", value: first.name },
        { label: "Email", value: first.email, href: `mailto:${first.email}` },
        !!first.phoneNumber && { label: "Phone", value: first.phoneNumber, href: `tel:${first.phoneNumber}` },
      ] : [] },
      ...others.map((guest, index) => ({ title: `Guest ${index + 2}`, rows: [
        { label: "Name", value: guest.name },
        { label: "Email", value: guest.email, href: `mailto:${guest.email}` },
        !!guest.phoneNumber && { label: "Phone", value: guest.phoneNumber, href: `tel:${guest.phoneNumber}` },
      ] })),
      { title: "Meeting", rows: [{ label: "Time", value: `${dateTime(booking.start)} – ${timeOnly.format(new Date(booking.end))}` }] },
      { title: "Booking answers", rows: answers },
    ]),
  };
}

export const leadKindLabel = { orderLead: "Buy Now", inquiryLead: "Contact", calBooking: "Meeting" } as const;
export const leadKindTone = { orderLead: "warning", inquiryLead: "info", calBooking: "neutral" } as const;

/** Converted = at least one linked order is confirmed or completed. */
export function leadStatus(orders: LeadOrder[]) {
  if (orders.some((order) => order.status === "confirmed" || order.status === "completed")) return { label: "Converted", tone: "success" } as const;
  if (orders.some((order) => order.status === "draft")) return { label: "Has draft order", tone: "neutral" } as const;
  return { label: "New", tone: "warning" } as const;
}
