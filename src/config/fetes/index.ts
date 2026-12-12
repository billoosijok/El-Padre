import type { FestiveEvent } from "./types";

import { noelMenu } from "./noel";
import { nouvelAnMenu } from "./nouvel-an";

export type { FestiveEvent } from "./types";

export const noelEvent: FestiveEvent = {
  id: "noel_2026",
  path: "/noel",
  flyer: "/assets/fetes/menu-noel-2026.jpg",
  menu: noelMenu,
  prices: [
    { amount: "65 €", dates: ["2026-12-24"], titleKey: "noel_price_eve_title", detailKey: "noel_price_eve_detail" },
    { amount: "45 €", dates: ["2026-12-24", "2026-12-25"], titleKey: "noel_price_day_title", detailKey: "noel_price_day_detail" },
  ],
  theme: {
    dark: "#6b0f15",
    paper: "#f1f1ef",
    ink: "#1f3a5f",
    heading: "#b0161d",
    accent: "#b0161d",
    accentOnDark: "#f3cf8a",
    ornament: "snowflake",
  },
  labels: {
    breadcrumb: "breadcrumbs_noel",
    seoTitle: "seo_noel_title",
    seoDescription: "seo_noel_description",
    kicker: "noel_kicker",
    title: "noel_title",
    subtitle: "noel_subtitle",
    ctaTitle: "noel_cta_title",
    ctaSubtitle: "noel_cta_subtitle",
  },
};

export const nouvelAnEvent: FestiveEvent = {
  id: "nouvel_an_2027",
  path: "/nouvel-an",
  flyer: "/assets/fetes/menu-nouvel-an-2027.jpg",
  menu: nouvelAnMenu,
  prices: [
    { amount: "75 €", dates: ["2026-12-31"], titleKey: "nouvel_an_price_eve_title", detailKey: "nouvel_an_price_eve_detail" },
    { amount: "50 €", dates: ["2026-12-31", "2027-01-01"], titleKey: "nouvel_an_price_day_title", detailKey: "nouvel_an_price_day_detail" },
  ],
  theme: {
    // Black and gold, from the New Year's Eve flyer.
    dark: "#08080a",
    paper: "#14151a",
    ink: "#f4f1ea",
    heading: "#f2b65a",
    accent: "#f2b65a",
    veggie: "#8fd9ae",
    ornament: "star",
  },
  labels: {
    breadcrumb: "breadcrumbs_nouvel_an",
    seoTitle: "seo_nouvel_an_title",
    seoDescription: "seo_nouvel_an_description",
    kicker: "nouvel_an_kicker",
    title: "nouvel_an_title",
    subtitle: "nouvel_an_subtitle",
    ctaTitle: "nouvel_an_cta_title",
    ctaSubtitle: "nouvel_an_cta_subtitle",
  },
};

const festiveEvents = [noelEvent, nouvelAnEvent];

/** The festive event whose menu is served on a booking date (YYYY-MM-DD), if any. */
export const getFestiveEventForDate = (date: string) =>
  festiveEvents.find((event) =>
    event.prices.some((price) => price.dates.includes(date)),
  );

/**
 * The first date of the event that hasn't passed yet (YYYY-MM-DD), used to
 * preselect the booking date from the event's page.
 */
export const getNextFestiveDate = (event: FestiveEvent, now: Date = new Date()) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  return event.prices
    .flatMap((price) => price.dates)
    .sort()
    .find((date) => date >= today);
};
