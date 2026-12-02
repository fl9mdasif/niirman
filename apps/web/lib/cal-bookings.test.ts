import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { CalBookingsError, getConsultationBookings } from "./cal-bookings";

const originalKey = process.env.CAL_API_KEY;

beforeEach(() => {
  process.env.CAL_API_KEY = "test-key";
});

afterEach(() => {
  if (originalKey === undefined) delete process.env.CAL_API_KEY;
  else process.env.CAL_API_KEY = originalKey;
  vi.unstubAllGlobals();
});

describe("getConsultationBookings", () => {
  it("filters by the consultation event and passes the next cursor", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({
        data: [{ id: 42, slug: "quick-consultation-meeting", users: [{ username: "niirman" }] }],
      }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({
        data: [{
          uid: "abc", title: "Consultation", start: "2026-12-02T09:00:00Z",
          end: "2026-12-02T09:30:00Z", status: "accepted",
          attendees: [{ name: "Guest", email: "guest@example.com", phoneNumber: "01700000000" }],
        }],
        pagination: { hasMore: true, nextCursor: "next-page" },
      }) });
    vi.stubGlobal("fetch", fetchMock);

    const page = await getConsultationBookings("current-page");

    expect(page.bookings).toHaveLength(1);
    expect(page.bookings[0].attendees[0].phoneNumber).toBe("01700000000");
    expect(page.nextCursor).toBe("next-page");
    expect(fetchMock.mock.calls[0][0]).toContain("username=niirman&eventSlug=quick-consultation-meeting");
    expect(fetchMock.mock.calls[1][0]).toContain("eventTypeId=42&limit=25&cursor=current-page");
    expect(fetchMock.mock.calls[1][1].headers["cal-api-version"]).toBe("2026-05-01");
  });

  it("reports missing configuration before making a request", async () => {
    delete process.env.CAL_API_KEY;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(getConsultationBookings()).rejects.toMatchObject({ kind: "configuration" } satisfies Partial<CalBookingsError>);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports upstream errors without exposing the response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    await expect(getConsultationBookings()).rejects.toMatchObject({ kind: "api", message: "Could not load Cal.com bookings." });
  });
});
