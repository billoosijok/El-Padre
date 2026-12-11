import type { SupportedLanguages } from "@/hooks/useTranslations";
import type labels from "@/config/labels.json";

export type Localized = Record<SupportedLanguages, string>;
export type LabelKey = keyof typeof labels;

export interface FestiveDish {
  name: Localized;
  description: Localized;
  veggie?: boolean;
}

export interface FestiveCourse {
  titleKey: "festive_course_entree" | "festive_course_plat" | "festive_course_dessert";
  dishes: FestiveDish[];
}

export interface FestivePrice {
  amount: string;
  /** Booking dates (YYYY-MM-DD) this price applies to. */
  dates: string[];
  titleKey: LabelKey;
  detailKey: LabelKey;
}

/** Colours and decoration for one festive page, taken from its printed flyer. */
export interface FestiveTheme {
  /** Hero overlay + prices section background. */
  dark: string;
  /** Menu section background. */
  paper: string;
  /** Headings and dish text on the paper background. */
  ink: string;
  /** Accent: kickers, prices, dividers, ornaments. */
  accent: string;
  ornament: "snowflake" | "star";
}

export interface FestiveEvent {
  id: string;
  path: string;
  flyer: string;
  menu: FestiveCourse[];
  prices: FestivePrice[];
  theme: FestiveTheme;
  /** Per-event labels in labels.json. */
  labels: {
    breadcrumb: LabelKey;
    seoTitle: LabelKey;
    seoDescription: LabelKey;
    kicker: LabelKey;
    title: LabelKey;
    subtitle: LabelKey;
    ctaTitle: LabelKey;
    ctaSubtitle: LabelKey;
  };
}
