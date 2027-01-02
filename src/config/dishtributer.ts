// Dishtributer booking API, version 1: the one place the site talks to it.
// Reference: docs/api/v1.md in the Dishtributer project.

// Going live or moving environment is a change to this one line.
const API_BASE = "https://dash.dishtributer.com/api/v1";

// Local development only: `VITE_DISHTRIBUTER_API_BASE=/dishtributer-staging yarn dev`
// sends the calls through the dev server to staging (see vite.config.ts).
// A production build always uses API_BASE.
export const DISHTRIBUTER_API_BASE =
  (import.meta.env.DEV && import.meta.env.VITE_DISHTRIBUTER_API_BASE) ||
  API_BASE;

const DISHTRIBUTER_API_KEY = "dt_7IuEnYlxkPABB3f5TmKXp6qme6CqeNp6";

// The reviews page Dishtributer hosts for El Padre: it asks for the rating,
// sends happy guests on to the review sites and keeps the rest private.
export const DISHTRIBUTER_REVIEWS_URL =
  "https://book.dishtributer.com/el-padre-restaurant-bar/reviews";

export interface Slot {
  time: string; // "HH:MM", in the restaurant's own time
  available: boolean; // whether this party can book it
  service: { id: string; name: string };
}

export type BookingStatus = "pending" | "confirmed";

export interface NewBooking {
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM", one of the available slots
  service?: string; // the slot's service id
  name: string;
  email: string;
  phone: string;
  adults: number;
  children: number;
  notes?: string;
  preOrder?: boolean;
}

// `code` is the API's own (`slot_unavailable`, `invalid`, `rate_limited`,
// `unauthorized`, `origin_not_allowed`, `plan_lapsed`, ...), or `network` when
// no usable answer came back. The message is English, for developers: the
// guest is shown the site's own words, chosen by the code.
export class DishtributerError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "DishtributerError";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${DISHTRIBUTER_API_BASE}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${DISHTRIBUTER_API_KEY}`,
        ...(init.body ? { "Content-Type": "application/json" } : {}),
      },
    });
  } catch (err) {
    // A caller that gave up is not a failure of the API.
    if (init.signal?.aborted) throw err;
    throw new DishtributerError("network", 0, "Dishtributer is unreachable.");
  }

  const body = await res.json().catch(() => null);

  if (!res.ok || body === null) {
    throw new DishtributerError(
      body?.error?.code ?? "network",
      res.status,
      body?.error?.message ?? `Unexpected answer (${res.status}).`,
    );
  }

  return body as T;
}

// The times the restaurant's services run on `date`, earliest first, each
// saying whether this party can book it. Empty when the date is not served
// or has passed.
export async function getSlots(
  date: string,
  adults: number,
  children: number,
  signal?: AbortSignal,
): Promise<Slot[]> {
  const query = new URLSearchParams({
    date,
    adults: String(adults),
    children: String(children),
  });
  const body = await request<{ slots?: Slot[] }>(`/slots?${query}`, {
    signal,
  });

  return Array.isArray(body.slots) ? body.slots : [];
}

// Makes the booking. The restaurant decides whether it is born pending or
// confirmed: anything other than an explicit `confirmed` is treated as
// pending, so a booking is never shown as confirmed by mistake.
export async function createBooking(
  booking: NewBooking,
): Promise<{ id: string; status: BookingStatus }> {
  const body = await request<{ id: string; status?: string }>("/bookings", {
    method: "POST",
    body: JSON.stringify(booking),
  });

  return {
    id: body.id,
    status: body.status === "confirmed" ? "confirmed" : "pending",
  };
}
