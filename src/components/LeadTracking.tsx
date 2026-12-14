"use client";

import { useEffect } from "react";
import { trackConversion, trackEvent } from "@/lib/analytics";

/**
 * Fires the GA4 `generate_lead` event and the Google Ads lead conversion when
 * the enquiry form sends the visitor to /thank-you after a successful submit.
 * Guarded by sessionStorage so a refresh or a later return to the page doesn't
 * inflate the count.
 */
const ONCE_KEY = "gb-lead-tracked";

export function LeadTracking() {
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(ONCE_KEY)) return;
      window.sessionStorage.setItem(ONCE_KEY, "1");
    } catch {
      /* storage unavailable, fall through and count it anyway */
    }

    trackEvent("generate_lead", { form_name: "Enquiry Form" });
    trackConversion("lead");
  }, []);

  return null;
}
