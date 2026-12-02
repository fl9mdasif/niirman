import { adminApi, AdminApiError } from "@/lib/admin-api";
import { getConsultationBooking } from "@/lib/cal-bookings";
import type { OrderFormData, SalesCategory, SalesOrder, SalesOrderPage, SalesStatus } from "@/lib/sales-types";
import type { FormLead } from "../leads/FormLeads";
import { OrdersManager } from "./OrdersManager";

export const instant = false;

const statuses: SalesStatus[] = ["draft", "confirmed", "completed", "cancelled"];
const categories: SalesCategory[] = ["material", "design", "construction"];

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

/** Turns a lead (or a booked meeting) into a pre-filled "Add order" form. */
async function sourcePrefill(kind?: string, id?: string): Promise<OrderFormData | null> {
  if (!kind || !id) return null;
  const base = { orderDate: today(), phone: "", email: "", address: "", notes: "", items: [], serviceTitle: "", budget: "" };
  if (kind === "calBooking") {
    const booking = await getConsultationBooking(id);
    if (!booking) throw new Error("Meeting lead not found");
    const attendee = booking.attendees[0];
    return {
      ...base, category: "design", customerName: attendee?.name ?? "", phone: attendee?.phoneNumber ?? "", email: attendee?.email ?? "",
      serviceTitle: booking.title,
      notes: Object.entries(booking.bookingFieldsResponses).map(([key, value]) => `${key}: ${typeof value === "string" ? value : JSON.stringify(value)}`).join("\n"),
      source: { kind: "calBooking", uid: booking.uid },
    };
  }
  if (kind !== "orderLead" && kind !== "inquiryLead") return null;
  const leads = await adminApi<FormLead[]>("/admin/form-leads");
  const lead = leads.find((item) => item.kind === kind && item.id === id);
  if (!lead) throw new Error("Form lead not found");
  if (lead.kind === "orderLead") {
    const products = await adminApi<{ id: string; price: number | null }[]>("/admin/products").catch(() => []);
    const price = products.find((item) => item.id === lead.productId)?.price;
    return {
      ...base, category: "material", customerName: lead.fullName, phone: lead.phone, address: lead.address,
      notes: [lead.note, lead.preferredDate && `Preferred date: ${lead.preferredDate}`, `District: ${lead.district}`].filter(Boolean).join("\n"),
      items: [{ description: lead.productName, productId: lead.productId, quantity: String(lead.quantity), unit: lead.unit, unitPrice: price == null ? "0.00" : price.toFixed(2) }],
      source: { kind: "orderLead", id: lead.id },
    };
  }
  return {
    ...base, category: "design", customerName: lead.fullName, phone: lead.phone, email: lead.email ?? "",
    serviceTitle: lead.subject, notes: lead.message,
    source: { kind: "inquiryLead", id: lead.id },
  };
}

export default async function OrdersPage({ searchParams }: {
  searchParams: Promise<{ status?: string; category?: string; q?: string; page?: string; order?: string; sourceKind?: string; sourceId?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Math.min(100000, Number.parseInt(params.page ?? "1", 10) || 1));
  const status = statuses.find((value) => value === params.status);
  const category = categories.find((value) => value === params.category);
  const q = (params.q ?? "").trim().slice(0, 100);

  const query = new URLSearchParams({ page: String(page) });
  if (status) query.set("status", status);
  if (category) query.set("category", category);
  if (q) query.set("q", q);

  let orders: SalesOrderPage = { items: [], total: 0, page, pageSize: 25 };
  let detail: SalesOrder | null = null;
  let prefill: OrderFormData | null = null;
  let error: string | null = null;
  let prefillError: string | null = null;
  try {
    orders = await adminApi<SalesOrderPage>(`/admin/sales/orders?${query}`);
    if (params.order) detail = await adminApi<SalesOrder>(`/admin/sales/orders/${encodeURIComponent(params.order)}`);
  } catch (cause) { error = cause instanceof AdminApiError ? cause.message : "Could not load orders"; }
  if (params.sourceKind && params.sourceId) {
    try { prefill = await sourcePrefill(params.sourceKind, params.sourceId); }
    catch (cause) { prefillError = cause instanceof Error ? cause.message : "Could not load lead"; }
  }

  return (
    <OrdersManager
      key={`${status ?? ""}-${category ?? ""}-${q}-${page}-${params.order ?? ""}-${params.sourceKind ?? ""}-${params.sourceId ?? ""}`}
      orders={orders}
      filters={{ status: status ?? "", category: category ?? "", q }}
      initialDetail={detail}
      prefill={prefill}
      error={error}
      prefillError={prefillError}
    />
  );
}
