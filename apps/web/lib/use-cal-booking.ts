"use client";

import { useCallback, useEffect, useRef } from "react";
// Type only: the embed itself is fetched at runtime, below, and never enters the first load.
import type { getCalApi } from "@calcom/embed-react";

const NAMESPACE = "niirman";
/** Empty until the client supplies their Cal.com link, so the button says so instead of failing. */
const calLink = process.env.NEXT_PUBLIC_CAL_LINK ?? "";

export const isBookingConnected = calLink !== "";

/**
 * Opens the Cal.com booking popup, themed to match the site.
 * Shared by the hero's booking card and the consultation section.
 */
export function useCalBooking() {
  const api = useRef<Awaited<ReturnType<typeof getCalApi>>>(null);

  useEffect(() => {
    if (!isBookingConnected) return;
    let cancelled = false;
    // Fetched only when a booking link is configured, so the embed never ships to visitors
    // who have nothing to book.
    import("@calcom/embed-react")
      .then(({ getCalApi }) => getCalApi({ namespace: NAMESPACE }))
      .then((cal) => {
        if (cancelled) return;
        api.current = cal;
        cal("ui", {
          theme: "dark",
          hideEventTypeDetails: false,
          cssVarsPerTheme: {
            light: { "cal-brand": "#e8a33d" },
            dark: { "cal-brand": "#e8a33d" },
          },
        });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /** `prefill` fills Cal's own form, so nothing the visitor already typed is lost. */
  const openBooking = useCallback((prefill?: { name?: string; notes?: string }) => {
    if (!api.current) return false;
    api.current("modal", { calLink, config: prefill });
    return true;
  }, []);

  return { openBooking, isBookingConnected };
}
