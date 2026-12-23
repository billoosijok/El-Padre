// Booking attribution: where a guest came from, taken from the `utm_*`
// parameters of the link they arrived on (e.g. `?utm_source=instagram`).
//
// The values are captured once on landing and kept in sessionStorage so they
// survive navigation inside the site, then travel with the booking (as a tag in
// the notes, since the Dishtributer API has no source field) and with the
// analytics conversion events fired on a successful booking.

const STORAGE_KEY = "elpadre-attribution";
const CONSENT_KEY = "elpadre-cookie-consent";
const MAX_LENGTH = 40;

export type Attribution = {
  source: string;
  medium?: string;
  campaign?: string;
};

// Keep the tag short and harmless: lowercase letters, digits and `_ . -` only.
function clean(value: string | null): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_LENGTH);
}

// Reads the UTM parameters of the current URL. A link carrying a `utm_source`
// replaces whatever was stored earlier in the session (last click wins).
export function captureAttribution(): void {
  if (typeof window === "undefined") return;

  try {
    const params = new URLSearchParams(window.location.search);
    const source = clean(params.get("utm_source"));

    if (!source) return;

    const medium = clean(params.get("utm_medium"));
    const campaign = clean(params.get("utm_campaign"));
    const attribution: Attribution = {
      source,
      ...(medium && { medium }),
      ...(campaign && { campaign }),
    };

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(attribution));
  } catch {
    // Storage unavailable (private mode, blocked): attribution is simply lost.
  }
}

export function getAttribution(): Attribution | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    const source = clean(stored?.source ?? null);

    if (!source) return null;

    const medium = clean(stored?.medium ?? null);
    const campaign = clean(stored?.campaign ?? null);

    return {
      source,
      ...(medium && { medium }),
      ...(campaign && { campaign }),
    };
  } catch {
    return null;
  }
}

// Notes tag shown to staff in the dashboard, e.g. `[Source: instagram]` or
// `[Source: instagram / story]` (source / medium / campaign, whichever are set).
// Empty when the guest came without a UTM link.
export function getAttributionTag(): string {
  const attribution = getAttribution();

  if (!attribution) return "";

  const parts = [
    attribution.source,
    attribution.medium,
    attribution.campaign,
  ].filter(Boolean);

  return `[Source: ${parts.join(" / ")}]`;
}

function hasMarketingConsent(): boolean {
  try {
    return (
      JSON.parse(localStorage.getItem(CONSENT_KEY) ?? "null")?.marketing ===
      true
    );
  } catch {
    return false;
  }
}

// Conversion events for a confirmed booking. GA only sends when the visitor
// accepted analytics cookies (the `ga-disable-*` flag blocks it otherwise);
// the Meta Pixel event is sent only with marketing consent.
export function trackBookingConversion(details: {
  guests: number;
  bookingDate: string;
  serviceName?: string;
  preOrder: boolean;
}): void {
  if (typeof window === "undefined") return;

  const attribution = getAttribution();
  const w = window as any;

  try {
    if (typeof w.gtag === "function") {
      w.gtag("event", "reservation_submitted", {
        booking_source: attribution?.source ?? "(none)",
        booking_medium: attribution?.medium ?? "(none)",
        booking_campaign: attribution?.campaign ?? "(none)",
        guests: details.guests,
        booking_date: details.bookingDate,
        service_name: details.serviceName ?? "(none)",
        pre_order: details.preOrder,
      });
    }

    if (typeof w.fbq === "function" && hasMarketingConsent()) {
      w.fbq("track", "Schedule", {
        content_name: details.serviceName ?? "reservation",
        num_guests: details.guests,
      });
    }
  } catch {
    // Tracking must never break the booking confirmation.
  }
}
