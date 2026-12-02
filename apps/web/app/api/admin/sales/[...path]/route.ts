import { NextResponse } from "next/server";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { requireAdminSession } from "@/lib/admin-guard";
import { CalBookingsError, getConsultationBooking } from "@/lib/cal-bookings";

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: Request, context: Context, method: "GET" | "POST" | "PUT" | "PATCH") {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;
  const { path } = await context.params;
  const url = new URL(request.url);
  const target = `/admin/sales/${path.map(encodeURIComponent).join("/")}${url.search}`;

  try {
    let body: unknown;
    if (method !== "GET") {
      try { body = await request.json(); }
      catch { return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 }); }
    }
    if (method === "POST" && path.length === 1 && path[0] === "orders" && body && typeof body === "object" && "source" in body) {
      const source = body.source;
      if (source && typeof source === "object" && "kind" in source && source.kind === "calBooking") {
        const uid = "uid" in source && typeof source.uid === "string" ? source.uid : "";
        if (!uid) return NextResponse.json({ ok: false, error: "Booking UID is required" }, { status: 400 });
        const booking = await getConsultationBooking(uid);
        if (!booking) return NextResponse.json({ ok: false, error: "Consultation booking not found" }, { status: 404 });
        body = {
          ...body,
          source: {
            kind: "calBooking",
            uid,
            occurredAt: booking.createdAt ?? booking.start,
            snapshot: {
              title: booking.title, start: booking.start, status: booking.status,
              attendees: booking.attendees, bookingFieldsResponses: booking.bookingFieldsResponses,
            },
          },
        };
      }
    }
    const data = await adminApi(target, {
      method,
      ...(method === "GET" ? {} : { body: JSON.stringify(body) }),
    });
    return NextResponse.json(data, { status: method === "POST" ? 201 : 200 });
  } catch (error) {
    const status = error instanceof AdminApiError ? error.status : error instanceof CalBookingsError ? 502 : 500;
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status });
  }
}

export const GET = (request: Request, context: Context) => forward(request, context, "GET");
export const POST = (request: Request, context: Context) => forward(request, context, "POST");
export const PUT = (request: Request, context: Context) => forward(request, context, "PUT");
export const PATCH = (request: Request, context: Context) => forward(request, context, "PATCH");
