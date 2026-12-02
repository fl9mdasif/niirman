"use client";

import { useCallback, useEffect, useRef } from "react";
// Type only: the embed itself is fetched at runtime, below, and never enters the first load.
import type { getCalApi } from "@calcom/embed-react";

const NAMESPACE = "niirman";
const calLink = process.env.NEXT_PUBLIC_CAL_LINK ?? "";

export const isBookingConnected = calLink !== "";

/** Opens the same Cal.com popup from the hero and consultation cards. */
export function useCalBooking() {
  const api = useRef<Promise<Awaited<ReturnType<typeof getCalApi>>> | null>(null);

  const getApi = useCallback(() => {
    if (!api.current) {
      // The embed stays out of the initial bundle. An early click shares the in-flight load.
      api.current = import("@calcom/embed-react")
        .then(({ getCalApi }) => getCalApi({ namespace: NAMESPACE }))
        .then((cal) => {
          cal("ui", {
            theme: "dark",
            hideEventTypeDetails: false,
            cssVarsPerTheme: {
              light: { "cal-brand": "#e8a33d" },
              dark: { "cal-brand": "#e8a33d" },
            },
          });
          return cal;
        })
        .catch((error) => {
          api.current = null;
          throw error;
        });
    }
    return api.current;
  }, []);

  useEffect(() => {
    if (isBookingConnected) void getApi().catch(() => {});
  }, [getApi]);

  const openBooking = useCallback(async (prefill?: { name?: string; notes?: string }) => {
    if (!isBookingConnected) return false;
    try {
      const cal = await getApi();
      cal("modal", { calLink, config: prefill });
      return true;
    } catch {
      return false;
    }
  }, [getApi]);

  return { openBooking, isBookingConnected };
}
