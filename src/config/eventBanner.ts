export interface EventBannerConfig {
  /** Unique per event so dismissing one banner doesn't hide the next. */
  id: string;
  expiryDate: string; // ISO-8601 string specifying when the event finishes
  textKey: string;
  ctaKey: string;
  /** Optional page the CTA links to. Without it, the CTA opens the reservation modal. */
  href?: string;
  /** When set, the event also takes the highlighted slot in the main navigation. */
  navLabelKey?: string;
  /** Label of this event's button when several events share the banner. */
  buttonKey?: string;
}

/**
 * Events in chronological order. The first one that hasn't expired yet is the
 * one shown, so each event hands over to the next automatically.
 */
export const eventBanners: EventBannerConfig[] = [
  {
    id: "noel_2026",
    expiryDate: "2026-12-26T00:00:00+01:00", // French local time when December 25th ends
    textKey: "banner_noel_text",
    ctaKey: "banner_menu_cta",
    href: "/noel",
    navLabelKey: "breadcrumbs_noel",
    buttonKey: "banner_button_noel",
  },
  {
    id: "nouvel_an_2027",
    expiryDate: "2027-01-02T00:00:00+01:00", // French local time when January 1st ends
    textKey: "banner_nouvel_an_text",
    ctaKey: "banner_menu_cta",
    href: "/nouvel-an",
    navLabelKey: "breadcrumbs_nouvel_an",
    buttonKey: "banner_button_nouvel_an",
  },
];

export const getActiveEvent = (now: Date = new Date()) =>
  eventBanners.find((event) => now < new Date(event.expiryDate));

/** Every event with a page that hasn't ended yet, in chronological order (for navigation). */
export const getUpcomingEventLinks = (now: Date = new Date()) =>
  eventBanners.filter(
    (event): event is EventBannerConfig & { href: string; navLabelKey: string } =>
      Boolean(event.href && event.navLabelKey) && now < new Date(event.expiryDate),
  );
