import { useEffect, useMemo, useRef, useState } from "react";
import { Input, Textarea } from "@heroui/input";
import { Button } from "@heroui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/hooks/useTranslations";
import labels from "@/config/labels.json";
import {
  DISHTRIBUTER_API_BASE,
  dishtributerHeaders,
} from "@/config/dishtributer";
import {
  DEFAULT_COUNTRY_BY_LANGUAGE,
  PHONE_PLACEHOLDER_BY_ISO,
  countPhoneDigits,
  extractInternationalPrefix,
  formatFullPhoneNumber,
  getCountryByIso,
  getSortedCountryGroups,
} from "@/config/countryDialCodes";
import { getFestiveEventForDate } from "@/config/fetes";
import { Ornament } from "@/components/FestiveOrnament";
import {
  getAttributionTag,
  trackBookingConversion,
} from "@/config/attribution";

const API_URL = `${DISHTRIBUTER_API_BASE}/public/bookings`;
const CONFIG_URL = `${DISHTRIBUTER_API_BASE}/public/config`;

// Reservation lead times (in minutes) from current time.
const DEFAULT_LEAD_MINUTES = 60; // 1 hour for standard services
const BRUNCH_LEAD_MINUTES = 15; // 15 minutes for Brunch
const LARGE_GROUP_THRESHOLD = 7;

function getLeadMinutes(serviceName: string): number {
  return serviceName.toLowerCase().includes("brunch")
    ? BRUNCH_LEAD_MINUTES
    : DEFAULT_LEAD_MINUTES;
}

// The evening service ("Dîner", formerly "Soir"). The old Soir id now belongs
// to the weekend-only "Tapas" afternoon service, so it must not be used here.
const SOIR_SERVICE_ID = "f9e16ad1-aa34-47d4-b23e-3affa108e25a";
const SOIR_SERVICE_NAMES = ["soir", "dîner", "diner"];

// The lunch service ("Déjeuner", formerly "Midi").
const DEJEUNER_SERVICE_ID = "4d87d41c-1898-4c33-9a6a-27cd41850ffa";
const DEJEUNER_SERVICE_NAMES = ["déjeuner", "dejeuner", "midi"];

// Dates the venue is exceptionally closed: no service is bookable and the form
// refuses to submit. `noticeKey` overrides the default closure message.
const CLOSED_DATES: Record<string, { noticeKey?: keyof typeof labels }> = {
  // Saturday 31 October 2026 — closed for bookings today.
  "2026-10-31": {},
};

// One-off evenings where only a fixed set of seatings is offered (Soir only).
// `noticeKey` is a labels.json key shown as a warning once the date is picked.
// `slotNotices` maps specific times (e.g., "19:30") to a labels.json key shown when selected.
// A key containing "inside_only" / "terrace_only" also locks the seating choice for that slot.
// `seatingMinutes` caps how long the table is held: picking a seating shows its
// start–end window (e.g. 19h–21h), and other services stop at the first seating.
const SPECIAL_DATES: Record<
  string,
  {
    times: string[];
    seatingMinutes?: number;
    noticeKey?: keyof typeof labels;
    slotNotices?: Record<string, keyof typeof labels>;
  }
> = {
  // Father's Day
  "2026-06-21": { times: ["18:30", "19:00", "21:00"] },
  "2026-08-20": {
    times: ["18:00", "19:30", "21:00"],
    noticeKey: "booking_notice_diners_only",
  },
  "2026-08-21": {
    times: ["18:00", "19:30", "21:00"],
    noticeKey: "booking_notice_diners_only",
    slotNotices: {
      "19:30": "booking_notice_inside_only_1930",
      "21:00": "booking_notice_inside_only_2100",
    },
  },
  "2026-08-22": {
    times: ["18:00", "19:30", "21:00"],
    noticeKey: "booking_notice_diners_only",
    slotNotices: {
      "19:30": "booking_notice_inside_only_1930",
      "21:00": "booking_notice_inside_only_2100",
    },
  },
  // Christmas Eve and New Year's Eve: three 2-hour seatings.
  "2026-12-24": { times: ["17:00", "19:00", "21:00"], seatingMinutes: 120 },
  // New Year's Eve: the interior is closed to bookings for the 21:00 seating.
  "2026-12-31": {
    times: ["17:00", "19:00", "21:00"],
    seatingMinutes: 120,
    slotNotices: { "21:00": "booking_notice_terrace_only_2100" },
  },
};

// Evenings where only terrace seating can be booked for the Soir service.
// Value is the labels.json key shown once a Soir slot is picked.
const TERRACE_ONLY_EVENINGS: Record<string, keyof typeof labels> = {
  // Saturday 5 December 2026
  "2026-12-05": "booking_notice_terrace_only",
};

// Lunches where the interior is closed to bookings: only terrace seating can
// be booked for the Déjeuner service. Value is the labels.json key shown once
// a Déjeuner slot is picked.
const TERRACE_ONLY_LUNCHES: Record<string, keyof typeof labels> = {
  // Christmas Eve and Christmas Day 2026
  "2026-12-24": "booking_notice_terrace_only_lunch",
  "2026-12-25": "booking_notice_terrace_only_lunch",
};

// Deep link: `?date=YYYY-MM-DD` preselects the booking date, on the reservation
// page (/reservation?date=2026-12-24) or with the modal (/?date=2026-12-24#reservation).
// Anything malformed, impossible or already past is ignored.
function getDateFromUrl(): string {
  if (typeof window === "undefined") return "";

  return validBookingDate(
    new URLSearchParams(window.location.search).get("date") ?? "",
  );
}

function validBookingDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const isRealDate =
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d;
  const startOfToday = new Date();

  startOfToday.setHours(0, 0, 0, 0);

  return isRealDate && date >= startOfToday ? value : "";
}

type Step = "form" | "preorder" | "success";
type SeatingPreference = "interieur" | "terrasse" | "";

interface FormData {
  name: string;
  date: string;
  adultsCount: string;
  childrenCount: string;
  seatingPreference: SeatingPreference;
  notes: string;
  phone: string;
  email: string;
}

// Mirror of Dishtributer's bookingConfig shape (see Dishtributer functions/src/types).
interface TimeRange {
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
}
interface BookingService {
  id: string;
  name: string;
  intervalMinutes: number;
  default: TimeRange;
  overrides?: Record<string, TimeRange | null>; // weekday -> range, or null = closed
}

interface Slot {
  time: string; // "HH:MM"
  disabled: boolean; // within the lead-time window
}
interface ServiceSlots {
  serviceId: string;
  serviceName: string;
  slots: Slot[];
}

// getDay() index (0 = Sunday) -> Dishtributer weekday key.
const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const pad = (n: number) => String(n).padStart(2, "0");

const isSoir = (service: { id: string; name: string }) =>
  service.id === SOIR_SERVICE_ID ||
  SOIR_SERVICE_NAMES.includes(service.name.trim().toLowerCase());

const isDejeuner = (service: { id: string; name: string }) =>
  service.id === DEJEUNER_SERVICE_ID ||
  DEJEUNER_SERVICE_NAMES.includes(service.name.trim().toLowerCase());

// "19:00" -> "19h" in French ("19h30" with minutes), unchanged elsewhere.
const formatTime = (time: string, language: string) => {
  if (language !== "fr") return time;
  const [h, m] = time.split(":");

  return `${Number(h)}h${m === "00" ? "" : m}`;
};

function buildServiceSlots(
  service: BookingService,
  dateStr: string,
  now: Date,
): ServiceSlots {
  const [y, mo, d] = dateStr.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(y, mo - 1, d).getDay()];
  const slots: Slot[] = [];

  const leadMinutes = getLeadMinutes(service.name);
  const leadCutoff = now.getTime() + leadMinutes * 60 * 1000;

  // Special evenings replace Soir's configured window with a fixed seating
  // list. Every other service (Brunch, Midi, ...) keeps its normal hours.
  const special = SPECIAL_DATES[dateStr];
  if (special && isSoir(service)) {
    for (const time of special.times) {
      const [sh, sm] = time.split(":").map(Number);
      const slotDate = new Date(y, mo - 1, d, sh, sm);
      if (slotDate.getTime() < now.getTime()) continue;
      slots.push({
        time,
        disabled: slotDate.getTime() < leadCutoff,
      });
    }
    return { serviceId: service.id, serviceName: service.name, slots };
  }

  // Per-weekday override wins; an explicit null means the venue is closed.
  let range: TimeRange | null = service.default;
  if (service.overrides && weekday in service.overrides) {
    range = service.overrides[weekday];
  }

  if (range && service.intervalMinutes >= 1) {
    const start = toMinutes(range.startTime);
    // The last bookable slot is one service interval before endTime (e.g., 11:15 for 11:30 endTime with 15m interval).
    let end = toMinutes(range.endTime) - service.intervalMinutes;

    // On fixed-seating evenings no other service may run into the seatings.
    if (special?.seatingMinutes) {
      end = Math.min(end, toMinutes(special.times[0]) - 1);
    }

    for (let m = start; m <= end; m += service.intervalMinutes) {
      const slotDate = new Date(y, mo - 1, d, Math.floor(m / 60), m % 60);
      // Never show slots already in the past.
      if (slotDate.getTime() < now.getTime()) continue;
      slots.push({
        time: `${pad(Math.floor(m / 60))}:${pad(m % 60)}`,
        disabled: slotDate.getTime() < leadCutoff,
      });
    }
  }

  return { serviceId: service.id, serviceName: service.name, slots };
}

const inputClass = {
  label: "text-gray-400 text-sm pb-0.5",
  inputWrapper:
    "bg-[#262626] border border-white/10 rounded-sm shadow-none " +
    "data-[hover=true]:border-padre-primary/40 data-[focus=true]:!border-padre-primary",
  input: "placeholder:text-neutral-500",
};

export function BookingForm({ initialDate }: { initialDate?: string } = {}) {
  const { goodLabel, language, getLocalizedPath } = useI18n();
  const [step, setStep] = useState<Step>("form");
  const [submitting, setSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(() => ({
    name: "",
    // A date handed over by the button that opened the form wins over the URL.
    date: (initialDate && validBookingDate(initialDate)) || getDateFromUrl(),
    adultsCount: "2",
    childrenCount: "0",
    seatingPreference: "",
    notes: "",
    phone: "",
    email: "",
  }));

  const [services, setServices] = useState<BookingService[]>([]);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [phoneCountry, setPhoneCountry] = useState<string>(
    () => DEFAULT_COUNTRY_BY_LANGUAGE[language] ?? "FR",
  );
  const hasPickedCountryRef = useRef(false);

  const locale =
    language === "fr" ? "fr-FR" : language === "es" ? "es-ES" : "en-GB";

  useEffect(() => {
    if (!hasPickedCountryRef.current) {
      setPhoneCountry(DEFAULT_COUNTRY_BY_LANGUAGE[language] ?? "FR");
    }
  }, [language]);

  const countryGroups = useMemo(() => getSortedCountryGroups(locale), [locale]);
  const selectedCountry = useMemo(() => getCountryByIso(phoneCountry), [phoneCountry]);
  const formattedPhone = formatFullPhoneNumber(phoneCountry, form.phone);

  const today = new Date().toISOString().split("T")[0];
  const isLargeGroup = (Number(form.adultsCount) || 0) > LARGE_GROUP_THRESHOLD;

  // Pull the venue's booking config (services / opening windows) once.
  useEffect(() => {
    fetch(CONFIG_URL, { headers: dishtributerHeaders })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = data?.bookingConfig?.services;
        if (Array.isArray(list)) setServices(list);
      })
      .catch(() => {
        /* non-fatal: time picker simply won't show */
      })
      .finally(() => setConfigLoaded(true));
  }, []);

  // Recompute available slots whenever the chosen date (or config) changes.
  const serviceSlots = useMemo(() => {
    if (!form.date || CLOSED_DATES[form.date] || services.length === 0)
      return [];
    const now = new Date();
    return services
      .map((s) => buildServiceSlots(s, form.date, now))
      .filter((g) => g.slots.length > 0);
  }, [form.date, services]);

  const hasConfiguredServices = services.length > 0;
  const hasAnySlots = serviceSlots.length > 0;
  const closedDate = form.date ? CLOSED_DATES[form.date] : undefined;
  const isClosedDate = Boolean(closedDate);
  const closedNoticeKey: keyof typeof labels | undefined = closedDate
    ? (closedDate.noticeKey ?? "booking_notice_closed")
    : undefined;
  const specialNoticeKey = form.date
    ? SPECIAL_DATES[form.date]?.noticeKey
    : undefined;
  // Christmas / New Year dates come with their own festive menu.
  const festiveEvent = form.date
    ? getFestiveEventForDate(form.date)
    : undefined;
  const specialSlotNoticeKey =
    form.date && selectedTime
      ? SPECIAL_DATES[form.date]?.slotNotices?.[selectedTime]
      : undefined;

  const isInsideOnly = Boolean(
    specialSlotNoticeKey && specialSlotNoticeKey.includes("inside_only"),
  );

  const selectedService = services.find((s) => s.id === selectedServiceId);
  const terraceOnlyNoticeKey =
    form.date && selectedService
      ? isSoir(selectedService)
        ? (TERRACE_ONLY_EVENINGS[form.date] ??
          (specialSlotNoticeKey?.includes("terrace_only")
            ? specialSlotNoticeKey
            : undefined))
        : isDejeuner(selectedService)
          ? TERRACE_ONLY_LUNCHES[form.date]
          : undefined
      : undefined;
  const isTerraceOnly = Boolean(terraceOnlyNoticeKey);

  // Fixed-length seating (e.g. 19:00 -> 21:00) for the picked evening slot.
  const seatingMinutes =
    selectedTime && selectedService && isSoir(selectedService)
      ? SPECIAL_DATES[form.date]?.seatingMinutes
      : undefined;
  const seatingWindow = seatingMinutes
    ? (() => {
        const endMinutes = (toMinutes(selectedTime) + seatingMinutes) % 1440;

        return {
          start: formatTime(selectedTime, language),
          end: formatTime(
            `${pad(Math.floor(endMinutes / 60))}:${pad(endMinutes % 60)}`,
            language,
          ),
        };
      })()
    : undefined;
  const slotNotice = seatingWindow
    ? goodLabel("booking_notice_seating_window")
        .replace("{start}", seatingWindow.start)
        .replace("{end}", seatingWindow.end)
    : specialSlotNoticeKey
      ? goodLabel(specialSlotNoticeKey)
      : undefined;

  useEffect(() => {
    if (isInsideOnly && form.seatingPreference === "terrasse") {
      setForm((prev) => ({ ...prev, seatingPreference: "interieur" }));
    }
  }, [isInsideOnly, form.seatingPreference]);

  useEffect(() => {
    if (isTerraceOnly && form.seatingPreference !== "terrasse") {
      setForm((prev) => ({ ...prev, seatingPreference: "terrasse" }));
    }
  }, [isTerraceOnly, form.seatingPreference]);

  const setField =
    (field: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setForm((prev) => ({ ...prev, [field]: value }));
      setError(null);
      // Changing the date invalidates any previously picked slot.
      if (field === "date") {
        setSelectedTime("");
        setSelectedServiceId("");
      }
    };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPhoneCountry(e.target.value);
    hasPickedCountryRef.current = true;
    setError(null);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const match = extractInternationalPrefix(rawValue, phoneCountry);

    if (match) {
      setPhoneCountry(match.iso);
      hasPickedCountryRef.current = true;
      setForm((prev) => ({ ...prev, phone: match.nationalNumber }));
    } else {
      setForm((prev) => ({ ...prev, phone: rawValue }));
    }

    setError(null);
  };

  const selectSlot = (serviceId: string, time: string) => {
    setSelectedServiceId(serviceId);
    setSelectedTime(time);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isClosedDate) {
      setError(goodLabel("booking_error_closed_date"));
      return;
    }
    if (isSubmittingRef.current || submitting) return;
    if (
      !form.name.trim() ||
      !form.date ||
      !form.adultsCount ||
      !form.phone.trim() ||
      !form.email.trim()
    ) {
      setError(goodLabel("booking_error_required"));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError(goodLabel("booking_error_email"));
      return;
    }
    if (
      countPhoneDigits(formattedPhone) < 6 ||
      countPhoneDigits(formattedPhone) > 15
    ) {
      setError(goodLabel("booking_error_phone"));
      return;
    }
    // A time is required only when slots are actually offered for the date.
    if (hasAnySlots && !selectedTime) {
      setError(goodLabel("booking_error_required"));
      return;
    }
    if (terraceOnlyNoticeKey && form.seatingPreference !== "terrasse") {
      setError(goodLabel(terraceOnlyNoticeKey));
      return;
    }
    if (isLargeGroup) {
      setStep("preorder");
    } else {
      submit(false);
    }
  };

  const submit = async (enablePreOrder: boolean) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setSubmitting(true);
    setError(null);
    const adults = Number(form.adultsCount) || 0;
    const children = Number(form.childrenCount) || 0;

    const rawNotes = form.notes.trim();
    let combinedNotes = rawNotes;
    if (form.seatingPreference === "interieur") {
      combinedNotes = rawNotes ? `[Intérieur] ${rawNotes}` : "[Intérieur]";
    } else if (form.seatingPreference === "terrasse") {
      combinedNotes = rawNotes ? `[Terrasse] ${rawNotes}` : "[Terrasse]";
    }

    // Booking source from the UTM link the guest arrived on, e.g.
    // `[Source: instagram]`, so staff see it in the dashboard.
    const sourceTag = getAttributionTag();

    if (sourceTag) {
      combinedNotes = combinedNotes
        ? `${sourceTag} ${combinedNotes}`
        : sourceTag;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: dishtributerHeaders,
        body: JSON.stringify({
          guestName: form.name.trim(),
          bookingDate: form.date,
          adultsCount: adults,
          childrenCount: children,
          notes: combinedNotes,
          phone: formattedPhone,
          email: form.email.trim(),
          ...(selectedTime && { bookingTime: selectedTime }),
          ...(selectedServiceId && { serviceId: selectedServiceId }),
          enablePreOrder,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || goodLabel("booking_error_generic"));
      }
      trackBookingConversion({
        guests: adults + children,
        bookingDate: form.date,
        serviceName: selectedService?.name,
        preOrder: enablePreOrder,
      });
      setStep("success");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : goodLabel("booking_error_generic"),
      );
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  };

  const formattedDate = form.date
    ? new Date(form.date + "T12:00:00").toLocaleDateString(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div className="w-full max-w-md mx-auto py-4">
      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleSubmit}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <p className="text-padre-primary text-xs uppercase tracking-[0.2em] font-bold font-lato">
                {goodLabel("booking_name_prefix")}
              </p>
              <Input
                aria-label={goodLabel("booking_name_prefix")}
                placeholder={goodLabel("booking_name_placeholder")}
                value={form.name}
                onChange={setField("name")}
                classNames={{
                  ...inputClass,
                  input: "text-lg font-cormorant placeholder:text-neutral-500",
                }}
                autoFocus
              />
            </div>

            <div className="w-full h-px bg-white/5" />

            <div className="flex flex-col gap-4">
              <Input
                label={goodLabel("booking_date_label")}
                type="date"
                min={today}
                value={form.date}
                onChange={setField("date")}
                classNames={inputClass}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label={goodLabel("booking_adults_label")}
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="50"
                  value={form.adultsCount}
                  onChange={setField("adultsCount")}
                  classNames={inputClass}
                />
                <Input
                  label={goodLabel("booking_children_label")}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="50"
                  value={form.childrenCount}
                  onChange={setField("childrenCount")}
                  classNames={inputClass}
                />
              </div>
            </div>

            {closedNoticeKey && (
              <div className="flex gap-3 items-start bg-padre-primary/10 border border-padre-primary/30 rounded-sm p-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 shrink-0 text-padre-primary mt-px"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                  />
                </svg>
                <p className="font-lato text-sm text-padre-primary leading-relaxed">
                  {goodLabel(closedNoticeKey)}
                </p>
              </div>
            )}

            {specialNoticeKey && (
              <div className="flex gap-3 items-start bg-padre-primary/10 border border-padre-primary/30 rounded-sm p-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 shrink-0 text-padre-primary mt-px"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                  />
                </svg>
                <p className="font-lato text-sm text-padre-primary leading-relaxed">
                  {goodLabel(specialNoticeKey)}
                </p>
              </div>
            )}

            {festiveEvent && !isClosedDate && (
              <motion.div
                key={festiveEvent.id}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-sm border px-4 py-3 flex flex-col gap-1.5"
                initial={{ opacity: 0, y: 6 }}
                style={{
                  // The border keeps a dark-paper card distinct from the dark form.
                  borderColor: `${festiveEvent.theme.accent}66`,
                  backgroundColor: festiveEvent.theme.paper,
                  color: festiveEvent.theme.ink,
                }}
              >
                <Ornament
                  className="pointer-events-none absolute -bottom-5 -right-5 opacity-15"
                  kind={festiveEvent.theme.ornament}
                  size={84}
                  style={{ color: festiveEvent.theme.accent }}
                />
                <div className="relative flex items-baseline justify-between gap-4">
                  <p
                    className="font-cormorant italic font-bold text-2xl leading-none"
                    style={{
                      color:
                        festiveEvent.theme.heading ?? festiveEvent.theme.ink,
                    }}
                  >
                    {goodLabel(festiveEvent.labels.title)}
                  </p>
                  <a
                    className="shrink-0 font-lato text-[11px] uppercase tracking-[0.12em] font-bold underline underline-offset-4 hover:opacity-70 transition-opacity"
                    href={getLocalizedPath(festiveEvent.path)}
                    rel="noopener"
                    style={{
                      color:
                        festiveEvent.theme.heading ?? festiveEvent.theme.ink,
                    }}
                    target="_blank"
                  >
                    {goodLabel("banner_menu_cta")} →
                  </a>
                </div>
                <p className="relative font-lato text-xs italic opacity-80">
                  {goodLabel("booking_notice_festive_menu")}
                </p>
                <ul className="relative flex flex-col gap-0.5">
                  {festiveEvent.prices
                    .filter((price) => price.dates.includes(form.date))
                    .map((price) => (
                      <li
                        key={price.titleKey}
                        className="flex items-baseline justify-between gap-4 font-lato text-sm"
                      >
                        <span>{goodLabel(price.titleKey)}</span>
                        <span className="whitespace-nowrap font-bold">
                          {price.amount}{" "}
                          <span className="text-xs font-normal opacity-70">
                            {goodLabel("festive_per_person")}
                          </span>
                        </span>
                      </li>
                    ))}
                </ul>
              </motion.div>
            )}

            {/* Time slots, driven by the venue's bookingConfig */}
            {hasConfiguredServices && !isClosedDate && (
              <div className="flex flex-col gap-3">
                <p className="text-gray-400 text-sm">
                  {goodLabel("booking_time_label")}
                </p>

                {!form.date ? (
                  <p className="text-neutral-500 text-sm font-lato italic">
                    {goodLabel("booking_time_hint")}
                  </p>
                ) : !configLoaded ? (
                  <p className="text-neutral-500 text-sm font-lato italic">
                    {goodLabel("booking_time_loading")}
                  </p>
                ) : !hasAnySlots ? (
                  <p className="text-neutral-500 text-sm font-lato italic">
                    {goodLabel("booking_time_none")}
                  </p>
                ) : (
                  <div className="flex flex-col gap-4">
                    {serviceSlots.map((group) => (
                      <div
                        key={group.serviceId}
                        className="flex flex-col gap-2"
                      >
                        <p className="text-padre-primary text-[11px] uppercase tracking-[0.15em] font-bold font-lato">
                          {group.serviceName}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {group.slots.map((slot) => {
                            const isSelected =
                              selectedServiceId === group.serviceId &&
                              selectedTime === slot.time;
                            return (
                              <button
                                key={`${group.serviceId}-${slot.time}`}
                                type="button"
                                disabled={slot.disabled}
                                onClick={() =>
                                  selectSlot(group.serviceId, slot.time)
                                }
                                className={`px-3 py-1.5 text-sm font-lato rounded-sm border transition-colors ${
                                  slot.disabled
                                    ? "bg-transparent text-neutral-600 border-white/5 line-through cursor-not-allowed"
                                    : isSelected
                                      ? "bg-[#c59d5f] text-black border-[#c59d5f] font-bold"
                                      : "bg-[#262626] text-white border-white/10 hover:border-padre-primary/50"
                                }`}
                              >
                                {slot.time}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    {slotNotice && (
                      <motion.div
                        key={slotNotice}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="flex gap-3 items-start bg-padre-primary/10 border border-padre-primary/30 rounded-sm p-3 mt-1"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-5 h-5 shrink-0 text-padre-primary mt-px"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12v-.008z"
                          />
                        </svg>
                        <p className="font-lato text-sm text-padre-primary leading-relaxed">
                          {slotNotice}
                        </p>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Seating preference (Intérieur / Terrasse) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <p className="text-gray-400 text-sm font-lato">
                  {goodLabel("booking_seating_label")}
                </p>
                {form.seatingPreference && !isInsideOnly && !isTerraceOnly && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, seatingPreference: "" }))
                    }
                    className="text-xs text-neutral-400 hover:text-white transition-colors font-lato underline cursor-pointer"
                  >
                    {goodLabel("booking_seating_no_preference")}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isTerraceOnly}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      seatingPreference:
                        prev.seatingPreference === "interieur"
                          ? ""
                          : "interieur",
                    }))
                  }
                  className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-sm border font-lato text-sm transition-all duration-200 ${
                    isTerraceOnly
                      ? "bg-transparent text-neutral-600 border-white/5 line-through cursor-not-allowed opacity-50"
                      : form.seatingPreference === "interieur"
                        ? "bg-[#c59d5f] text-black border-[#c59d5f] font-bold shadow-md shadow-[#c59d5f]/10 cursor-pointer"
                        : "bg-[#262626] text-white border-white/10 hover:border-padre-primary/50 hover:bg-[#2b2b2b] cursor-pointer"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={
                      form.seatingPreference === "interieur" ? 2 : 1.5
                    }
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                    />
                  </svg>
                  <span>{goodLabel("booking_seating_interieur")}</span>
                </button>

                <button
                  type="button"
                  disabled={isInsideOnly}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      seatingPreference:
                        prev.seatingPreference === "terrasse" && !isTerraceOnly
                          ? ""
                          : "terrasse",
                    }))
                  }
                  className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-sm border font-lato text-sm transition-all duration-200 ${
                    isInsideOnly
                      ? "bg-transparent text-neutral-600 border-white/5 line-through cursor-not-allowed opacity-50"
                      : form.seatingPreference === "terrasse"
                        ? "bg-[#c59d5f] text-black border-[#c59d5f] font-bold shadow-md shadow-[#c59d5f]/10 cursor-pointer"
                        : "bg-[#262626] text-white border-white/10 hover:border-padre-primary/50 hover:bg-[#2b2b2b] cursor-pointer"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={
                      form.seatingPreference === "terrasse" ? 2 : 1.5
                    }
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                    />
                  </svg>
                  <span>{goodLabel("booking_seating_terrasse")}</span>
                </button>
              </div>

              {terraceOnlyNoticeKey ? (
                <p className="font-lato text-sm text-padre-primary leading-relaxed pt-0.5">
                  {goodLabel(terraceOnlyNoticeKey)}
                </p>
              ) : (
                <p className="text-neutral-500 text-xs font-lato italic leading-relaxed pt-0.5">
                  {goodLabel("booking_seating_hint")}
                </p>
              )}
            </div>

            <Input
              autoCapitalize="none"
              autoComplete="tel-national"
              autoCorrect="off"
              classNames={{
                ...inputClass,
                inputWrapper: `${inputClass.inputWrapper} group-data-[focus-within=true]:!border-padre-primary`,
              }}
              inputMode="tel"
              label={goodLabel("booking_phone_label")}
              name="phone"
              placeholder={
                PHONE_PLACEHOLDER_BY_ISO[selectedCountry.iso] ??
                goodLabel("booking_phone_placeholder")
              }
              spellCheck="false"
              startContent={
                <div className="relative flex items-center shrink-0 pr-2.5 mr-1 border-r border-white/10 rounded-sm has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-padre-primary">
                  <span
                    aria-hidden="true"
                    className="flex items-center gap-1.5 text-sm text-white select-none pointer-events-none whitespace-nowrap"
                  >
                    <span className="font-lato">
                      {selectedCountry.dialCode}
                    </span>
                    <svg
                      className="w-3.5 h-3.5 text-neutral-400"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <select
                    aria-label={goodLabel("booking_phone_country_label")}
                    autoComplete="tel-country-code"
                    className="phone-country-select absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base"
                    name="phoneCountry"
                    value={phoneCountry}
                    onChange={handleCountryChange}
                  >
                    <optgroup label={goodLabel("booking_phone_group_popular")}>
                      {countryGroups.popular.map((country) => (
                        <option
                          key={country.iso}
                          className="bg-[#1a1a1a] text-white"
                          value={country.iso}
                        >
                          {`${country.name} (${country.dialCode})`}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={goodLabel("booking_phone_group_all")}>
                      {countryGroups.others.map((country) => (
                        <option
                          key={country.iso}
                          className="bg-[#1a1a1a] text-white"
                          value={country.iso}
                        >
                          {`${country.name} (${country.dialCode})`}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              }
              type="tel"
              value={form.phone}
              onChange={handlePhoneChange}
            />

            <Input
              label={goodLabel("booking_email_label")}
              type="email"
              value={form.email}
              onChange={setField("email")}
              classNames={inputClass}
            />

            <Textarea
              label={goodLabel("booking_notes_label")}
              placeholder={goodLabel("booking_notes_placeholder")}
              value={form.notes}
              onChange={setField("notes")}
              minRows={3}
              classNames={inputClass}
            />

            {error && <p className="text-red-400 text-sm font-lato">{error}</p>}

            <Button
              type="submit"
              className="mt-1 h-12 bg-[#c59d5f] text-black font-bold uppercase tracking-[0.2em] text-sm rounded-sm hover:bg-white transition-colors"
              isLoading={submitting}
              isDisabled={submitting || isClosedDate}
            >
              {submitting
                ? goodLabel("booking_loading")
                : goodLabel("booking_submit")}
            </Button>
          </motion.form>
        )}

        {step === "preorder" && (
          <motion.div
            key="preorder"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center gap-8 text-center py-4"
          >
            <div className="w-16 h-16 rounded-full bg-padre-primary/10 border border-padre-primary/30 flex items-center justify-center text-padre-primary">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-8 h-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
                />
              </svg>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-cormorant text-3xl text-white">
                {goodLabel("booking_preorder_title")}
              </h3>
              <p className="font-lato text-gray-400 text-base leading-relaxed max-w-xs mx-auto">
                {goodLabel("booking_preorder_desc")}
              </p>
            </div>

            {error && <p className="text-red-400 text-sm font-lato">{error}</p>}

            <div className="flex flex-col gap-3 w-full">
              <Button
                className="h-12 bg-[#c59d5f] text-black font-bold uppercase tracking-[0.2em] text-sm rounded-sm hover:bg-white transition-colors"
                onPress={() => submit(true)}
                isLoading={submitting}
                isDisabled={submitting}
              >
                {goodLabel("booking_preorder_yes")}
              </Button>
              <Button
                variant="bordered"
                className="h-12 border-white/10 text-gray-400 hover:border-white/30 hover:text-white text-sm uppercase tracking-[0.15em] rounded-sm transition-colors"
                onPress={() => submit(false)}
                isDisabled={submitting}
              >
                {goodLabel("booking_preorder_no")}
              </Button>
            </div>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center gap-8 text-center py-4"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.15,
                type: "spring",
                stiffness: 180,
                damping: 15,
              }}
              className="w-20 h-20 rounded-full bg-padre-primary/10 border-2 border-padre-primary flex items-center justify-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-10 h-10 text-padre-primary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </motion.div>

            <div className="flex flex-col gap-3">
              <h3 className="font-cormorant text-4xl text-white">
                {goodLabel("booking_success_title")}
              </h3>
              <p className="font-lato text-gray-400 text-base leading-relaxed max-w-xs mx-auto">
                {goodLabel("booking_success_message")}
              </p>
            </div>

            <div className="w-full bg-[#262626] border border-white/5 rounded-sm p-6 text-left flex flex-col gap-3">
              <p className="text-padre-primary text-xs uppercase tracking-[0.2em] font-bold font-lato mb-1">
                {goodLabel("booking_success_details")}
              </p>
              {[
                {
                  key: "name",
                  label: goodLabel("booking_name_prefix"),
                  value: form.name,
                },
                {
                  key: "date",
                  label: goodLabel("booking_date_label"),
                  value: formattedDate,
                },
                ...(selectedTime
                  ? [
                      {
                        key: "time",
                        label: goodLabel("booking_time_label"),
                        value: seatingWindow
                          ? `${seatingWindow.start} – ${seatingWindow.end}`
                          : selectedTime,
                      },
                    ]
                  : []),
                {
                  key: "adults",
                  label: goodLabel("booking_adults_label"),
                  value: form.adultsCount,
                },
                ...(Number(form.childrenCount) > 0
                  ? [
                      {
                        key: "children",
                        label: goodLabel("booking_children_label"),
                        value: form.childrenCount,
                      },
                    ]
                  : []),
                ...(form.seatingPreference
                  ? [
                      {
                        key: "seating",
                        label: goodLabel("booking_seating_label"),
                        value: goodLabel(
                          form.seatingPreference === "interieur"
                            ? "booking_seating_interieur"
                            : "booking_seating_terrasse",
                        ),
                      },
                    ]
                  : []),
                ...(form.notes.trim()
                  ? [
                      {
                        key: "notes",
                        label: goodLabel("booking_notes_label"),
                        value: form.notes.trim(),
                      },
                    ]
                  : []),
                {
                  key: "phone",
                  label: goodLabel("booking_phone_label"),
                  value: formattedPhone,
                },
              ].map(({ key, label, value }) => (
                <div
                  key={key}
                  className="flex justify-between font-lato text-sm gap-4"
                >
                  <span className="text-gray-500 shrink-0">{label}</span>
                  <span className="text-white font-medium text-right capitalize">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
