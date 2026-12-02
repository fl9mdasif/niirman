import "server-only";

const CAL_API = "https://api.cal.com/v2";
const EVENT_SLUG = "quick-consultation-meeting";
const USERNAME = "niirman";
const PAGE_SIZE = 25;

export type ConsultationBooking = {
  uid: string;
  title: string;
  description: string | null;
  start: string;
  end: string;
  createdAt: string | null;
  status: string;
  location: string | null;
  meetingUrl: string | null;
  hosts: { name: string; email: string }[];
  bookingFieldsResponses: Record<string, unknown>;
  attendees: { name: string; email: string; phoneNumber?: string | null }[];
};

export type ConsultationBookingsPage = {
  bookings: ConsultationBooking[];
  nextCursor: string | null;
};

export class CalBookingsError extends Error {
  constructor(public kind: "configuration" | "api") {
    super(kind === "configuration" ? "Cal.com is not configured." : "Could not load Cal.com bookings.");
  }
}

async function calGet(path: string, version: string, key: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${CAL_API}${path}`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${key}`,
        "cal-api-version": version,
      },
    });
  } catch {
    throw new CalBookingsError("api");
  }
  if (!response.ok) throw new CalBookingsError("api");
  try {
    return await response.json();
  } catch {
    throw new CalBookingsError("api");
  }
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

/** Reads one page of bookings for Niirman’s consultation event, without exposing the API key. */
async function consultationEventId(key: string) {
  const eventQuery = new URLSearchParams({ username: USERNAME, eventSlug: EVENT_SLUG });
  const eventResponse = record(await calGet(`/event-types?${eventQuery}`, "2026-06-12", key));
  const eventTypes = eventResponse?.data;
  const event = Array.isArray(eventTypes) ? eventTypes.map(record).find((item) =>
    item?.slug === EVENT_SLUG &&
    Array.isArray(item.users) &&
    item.users.some((user: unknown) => record(user)?.username === USERNAME)
  ) : null;
  if (!event || typeof event.id !== "number") throw new CalBookingsError("configuration");
  return event.id;
}

function toBooking(item: Record<string, unknown>): ConsultationBooking {
  return {
    uid: item.uid as string,
    title: typeof item.title === "string" ? item.title : "Consultation",
    description: typeof item.description === "string" ? item.description : null,
    start: item.start as string,
    end: item.end as string,
    createdAt: typeof item.createdAt === "string" ? item.createdAt : null,
    status: typeof item.status === "string" ? item.status : "unknown",
    location: typeof item.location === "string" ? item.location : null,
    meetingUrl: typeof item.meetingUrl === "string" ? item.meetingUrl : null,
    hosts: Array.isArray(item.hosts) ? item.hosts.map(record).filter((host): host is Record<string, unknown> => !!host).map((host) => ({
      name: typeof host.name === "string" ? host.name : "Host",
      email: typeof host.email === "string" ? host.email : "",
    })) : [],
    bookingFieldsResponses: record(item.bookingFieldsResponses) ?? {},
    attendees: Array.isArray(item.attendees) ? item.attendees.map(record).filter((attendee): attendee is Record<string, unknown> => !!attendee).map((attendee) => ({
      name: typeof attendee.name === "string" ? attendee.name : "Guest",
      email: typeof attendee.email === "string" ? attendee.email : "",
      phoneNumber: typeof attendee.phoneNumber === "string" ? attendee.phoneNumber : null,
    })) : [],
  };
}

async function bookingPage(key: string, query: URLSearchParams) {
  const bookingResponse = record(await calGet(`/bookings?${query}`, "2026-05-01", key));
  if (!bookingResponse || !Array.isArray(bookingResponse.data)) throw new CalBookingsError("api");
  return {
    bookings: bookingResponse.data.map(record).filter((item): item is Record<string, unknown> =>
      !!item && typeof item.uid === "string" && typeof item.start === "string" && typeof item.end === "string"
    ).map(toBooking),
    pagination: record(bookingResponse.pagination),
  };
}

export async function getConsultationBookings(cursor?: string): Promise<ConsultationBookingsPage> {
  const key = process.env.CAL_API_KEY;
  if (!key) throw new CalBookingsError("configuration");
  const eventId = await consultationEventId(key);

  const bookingQuery = new URLSearchParams({ eventTypeId: String(eventId), limit: String(PAGE_SIZE) });
  if (cursor) bookingQuery.set("cursor", cursor);
  const { bookings, pagination } = await bookingPage(key, bookingQuery);
  return {
    bookings,
    nextCursor: pagination?.hasMore === true && typeof pagination.nextCursor === "string"
      ? pagination.nextCursor
      : null,
  };
}

/** Re-checks a single Cal booking when converting it to an order. */
export async function getConsultationBooking(uid: string): Promise<ConsultationBooking | null> {
  const key = process.env.CAL_API_KEY;
  if (!key) throw new CalBookingsError("configuration");
  const eventId = await consultationEventId(key);
  const query = new URLSearchParams({ eventTypeId: String(eventId), bookingUid: uid, limit: "1" });
  const { bookings } = await bookingPage(key, query);
  return bookings.find((booking) => booking.uid === uid) ?? null;
}
