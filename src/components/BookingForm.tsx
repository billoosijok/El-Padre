import { useEffect, useMemo, useRef, useState } from "react";
import { Input, Textarea } from "@heroui/input";
import { Button } from "@heroui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/hooks/useTranslations";
import {
  DishtributerError,
  createBooking,
  getSlots,
  type BookingStatus,
  type Slot,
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
import {
  RESERVATION_PHONE_DISPLAY,
  RESERVATION_PHONE_HREF,
} from "@/config/reservations";

// Reservation lead times (in minutes) from current time.
const DEFAULT_LEAD_MINUTES = 60; // 1 hour for standard services
const BRUNCH_LEAD_MINUTES = 15; // 15 minutes for Brunch
const LARGE_GROUP_THRESHOLD = 7;

function getLeadMinutes(serviceName: string): number {
  return serviceName.toLowerCase().includes("brunch")
    ? BRUNCH_LEAD_MINUTES
    : DEFAULT_LEAD_MINUTES;
}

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

// A time as the form shows it. It cannot be picked when Dishtributer says the
// party cannot book it, or when it falls inside the site's own lead time.
interface PickableSlot {
  time: string; // "HH:MM"
  disabled: boolean;
}
interface ServiceSlots {
  serviceId: string;
  serviceName: string;
  slots: PickableSlot[];
}

// Groups Dishtributer's flat slot list by service, in the order received.
function groupSlots(slots: Slot[], dateStr: string, now: Date): ServiceSlots[] {
  const [y, mo, d] = dateStr.split("-").map(Number);
  const groups: ServiceSlots[] = [];

  for (const slot of slots) {
    const [h, m] = slot.time.split(":").map(Number);
    const leadCutoff =
      now.getTime() + getLeadMinutes(slot.service.name) * 60 * 1000;
    const tooSoon = new Date(y, mo - 1, d, h, m).getTime() < leadCutoff;
    let group = groups.find((g) => g.serviceId === slot.service.id);

    if (!group) {
      group = {
        serviceId: slot.service.id,
        serviceName: slot.service.name,
        slots: [],
      };
      groups.push(group);
    }
    group.slots.push({
      time: slot.time,
      disabled: !slot.available || tooSoon,
    });
  }

  return groups;
}

const isWholeNumber = (value: string, min: number) => {
  const n = Number(value);

  return Number.isInteger(n) && n >= min;
};

const inputClass = {
  label: "text-gray-400 text-sm pb-0.5",
  inputWrapper:
    "bg-[#262626] border border-white/10 rounded-sm shadow-none " +
    "data-[hover=true]:border-padre-primary/40 data-[focus=true]:!border-padre-primary",
  input: "placeholder:text-neutral-500",
};

// Shown instead of the form when online booking cannot go through for a
// reason the guest cannot fix: they are asked to call.
function BookingUnavailableNotice() {
  const { goodLabel } = useI18n();

  return (
    <div className="w-full max-w-md mx-auto py-8 flex flex-col items-center text-center gap-6">
      <p className="text-padre-primary text-xs uppercase tracking-[0.2em] font-bold font-lato">
        {goodLabel("booking_paused_eyebrow")}
      </p>
      <h2 className="text-3xl font-cormorant text-white leading-tight">
        {goodLabel("booking_paused_title")}
      </h2>
      <div className="h-px w-16 bg-padre-primary" />
      <p className="text-gray-400 font-lato leading-relaxed">
        {goodLabel("booking_paused_text")}
      </p>
      <a
        className="text-4xl font-cormorant text-white hover:text-padre-primary transition-colors"
        href={RESERVATION_PHONE_HREF}
      >
        {RESERVATION_PHONE_DISPLAY}
      </a>
      <Button
        as="a"
        className="btn-ghost px-10 py-6 text-lg"
        href={RESERVATION_PHONE_HREF}
        variant="bordered"
      >
        {goodLabel("booking_paused_cta")}
      </Button>
    </div>
  );
}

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

  // null while the times for the chosen date and party are being asked for.
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotsBusy, setSlotsBusy] = useState(false);
  const [slotsReload, setSlotsReload] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>("pending");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedService, setSelectedService] = useState<
    Slot["service"] | null
  >(null);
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

  const partyValid =
    isWholeNumber(form.adultsCount, 1) &&
    isWholeNumber(form.childrenCount || "0", 0);

  // Ask Dishtributer for the times this party can book on the chosen date,
  // again whenever the date or the party changes, or a booking was refused.
  useEffect(() => {
    setSlots(null);
    setSlotsBusy(false);
    if (!form.date || !partyValid) return;

    const controller = new AbortController();
    let retry: number | undefined;
    // A short wait so typing a party size does not ask once per keystroke.
    const timer = window.setTimeout(() => {
      getSlots(
        form.date,
        Number(form.adultsCount),
        Number(form.childrenCount) || 0,
        controller.signal,
      )
        .then(setSlots)
        .catch((err) => {
          if (controller.signal.aborted) return;
          if (err instanceof DishtributerError && err.code === "rate_limited") {
            setSlotsBusy(true);
            retry = window.setTimeout(() => setSlotsReload((n) => n + 1), 5000);
          } else {
            setUnavailable(true);
          }
        });
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
      window.clearTimeout(retry);
    };
  }, [form.date, form.adultsCount, form.childrenCount, partyValid, slotsReload]);

  const serviceSlots = useMemo(
    () => (slots && form.date ? groupSlots(slots, form.date, new Date()) : []),
    [slots, form.date],
  );
  const hasBookableSlot = serviceSlots.some((g) =>
    g.slots.some((s) => !s.disabled),
  );

  // A time picked for one party may not be open to another: drop it when the
  // fresh list no longer offers it.
  useEffect(() => {
    if (!slots || !selectedTime) return;
    const stillPickable = serviceSlots.some(
      (g) =>
        g.serviceId === selectedService?.id &&
        g.slots.some((s) => s.time === selectedTime && !s.disabled),
    );

    if (!stillPickable) {
      setSelectedTime("");
      setSelectedService(null);
    }
  }, [slots, serviceSlots, selectedTime, selectedService]);

  // Christmas / New Year dates come with their own festive menu.
  const festiveEvent = form.date
    ? getFestiveEventForDate(form.date)
    : undefined;

  const setField =
    (field: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setForm((prev) => ({ ...prev, [field]: value }));
      setError(null);
      // Changing the date invalidates any previously picked slot.
      if (field === "date") {
        setSelectedTime("");
        setSelectedService(null);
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

  const selectSlot = (service: Slot["service"], time: string) => {
    setSelectedService(service);
    setSelectedTime(time);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || submitting) return;
    if (
      !form.name.trim() ||
      !form.date ||
      !partyValid ||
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
    // Dishtributer takes no booking without one of its times.
    if (!selectedTime) {
      setError(goodLabel("booking_error_time"));
      return;
    }
    if (isLargeGroup) {
      setStep("preorder");
    } else {
      submit(false);
    }
  };

  const submit = async (preOrder: boolean) => {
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
      const booking = await createBooking({
        date: form.date,
        time: selectedTime,
        ...(selectedService && { service: selectedService.id }),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: formattedPhone,
        adults,
        children,
        ...(combinedNotes && { notes: combinedNotes }),
        preOrder,
      });

      setBookingStatus(booking.status);
      trackBookingConversion({
        guests: adults + children,
        bookingDate: form.date,
        serviceName: selectedService?.name,
        preOrder,
      });
      setStep("success");
    } catch (err) {
      const code = err instanceof DishtributerError ? err.code : "network";

      if (code === "slot_unavailable") {
        // Taken or passed since the times were shown: ask again, pick another.
        setSelectedTime("");
        setSelectedService(null);
        setSlotsReload((n) => n + 1);
        setError(goodLabel("booking_error_slot_taken"));
        setStep("form");
      } else if (code === "invalid") {
        setError(goodLabel("booking_error_check_details"));
        setStep("form");
      } else if (code === "rate_limited") {
        setError(goodLabel("booking_error_rate_limited"));
      } else {
        // Nothing the guest can fix (unreachable, refused key or origin,
        // lapsed plan): ask them to call.
        setUnavailable(true);
      }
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

  if (unavailable) return <BookingUnavailableNotice />;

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

            {festiveEvent && (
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

            {/* Time slots, as Dishtributer offers them to this party */}
            <div className="flex flex-col gap-3">
              <p className="text-gray-400 text-sm">
                {goodLabel("booking_time_label")}
              </p>

              {!form.date || !partyValid ? (
                <p className="text-neutral-500 text-sm font-lato italic">
                  {goodLabel("booking_time_hint")}
                </p>
              ) : slotsBusy ? (
                <p className="text-neutral-500 text-sm font-lato italic">
                  {goodLabel("booking_error_rate_limited")}
                </p>
              ) : slots === null ? (
                <p className="text-neutral-500 text-sm font-lato italic">
                  {goodLabel("booking_time_loading")}
                </p>
              ) : (
                <div className="flex flex-col gap-4">
                  {serviceSlots.map((group) => (
                    <div key={group.serviceId} className="flex flex-col gap-2">
                      <p className="text-padre-primary text-[11px] uppercase tracking-[0.15em] font-bold font-lato">
                        {group.serviceName}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {group.slots.map((slot) => {
                          const isSelected =
                            selectedService?.id === group.serviceId &&
                            selectedTime === slot.time;

                          return (
                            <button
                              key={`${group.serviceId}-${slot.time}`}
                              className={`px-3 py-1.5 text-sm font-lato rounded-sm border transition-colors ${
                                slot.disabled
                                  ? "bg-transparent text-neutral-600 border-white/5 line-through cursor-not-allowed"
                                  : isSelected
                                    ? "bg-[#c59d5f] text-black border-[#c59d5f] font-bold"
                                    : "bg-[#262626] text-white border-white/10 hover:border-padre-primary/50"
                              }`}
                              disabled={slot.disabled}
                              type="button"
                              onClick={() =>
                                selectSlot(
                                  {
                                    id: group.serviceId,
                                    name: group.serviceName,
                                  },
                                  slot.time,
                                )
                              }
                            >
                              {slot.time}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {/* Not served that day, closed, or nothing left for the party */}
                  {!hasBookableSlot && (
                    <p className="text-neutral-500 text-sm font-lato italic">
                      {goodLabel("booking_time_none")}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Seating preference (Intérieur / Terrasse) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <p className="text-gray-400 text-sm font-lato">
                  {goodLabel("booking_seating_label")}
                </p>
                {form.seatingPreference && (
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
                    form.seatingPreference === "interieur"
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
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      seatingPreference:
                        prev.seatingPreference === "terrasse" ? "" : "terrasse",
                    }))
                  }
                  className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-sm border font-lato text-sm transition-all duration-200 ${
                    form.seatingPreference === "terrasse"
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

              <p className="text-neutral-500 text-xs font-lato italic leading-relaxed pt-0.5">
                {goodLabel("booking_seating_hint")}
              </p>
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
              isDisabled={submitting}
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
                {goodLabel(
                  bookingStatus === "confirmed"
                    ? "booking_confirmed_title"
                    : "booking_success_title",
                )}
              </h3>
              <p className="font-lato text-gray-400 text-base leading-relaxed max-w-xs mx-auto">
                {goodLabel(
                  bookingStatus === "confirmed"
                    ? "booking_confirmed_message"
                    : "booking_success_message",
                )}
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
                {
                  key: "time",
                  label: goodLabel("booking_time_label"),
                  value: selectedTime,
                },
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
