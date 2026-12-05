import type { SupportedLanguages } from "@/hooks/useTranslations";

export interface CountryDialCode {
  iso: string;
  dialCode: string;
  fallbackName: string;
  keepLeadingZero?: boolean;
  priority?: number;
}

export interface LocalizedCountry extends CountryDialCode {
  name: string;
}

export const DEFAULT_COUNTRY_BY_LANGUAGE: Record<SupportedLanguages, string> = {
  fr: "FR",
  en: "GB",
  es: "ES",
};

export const PINNED_COUNTRY_ISOS = ["FR", "GB", "ES"] as const;

export const PHONE_PLACEHOLDER_BY_ISO: Record<string, string> = {
  FR: "6 00 00 00 00",
  GB: "7700 900000",
  ES: "600 00 00 00",
};

export const COUNTRY_DIAL_CODES: readonly CountryDialCode[] = [
  { iso: "AF", dialCode: "+93", fallbackName: "Afghanistan" },
  { iso: "AX", dialCode: "+358", fallbackName: "Åland Islands" },
  { iso: "AL", dialCode: "+355", fallbackName: "Albania" },
  { iso: "DZ", dialCode: "+213", fallbackName: "Algeria" },
  { iso: "AS", dialCode: "+1", fallbackName: "American Samoa" },
  { iso: "AD", dialCode: "+376", fallbackName: "Andorra" },
  { iso: "AO", dialCode: "+244", fallbackName: "Angola" },
  { iso: "AI", dialCode: "+1", fallbackName: "Anguilla" },
  { iso: "AG", dialCode: "+1", fallbackName: "Antigua and Barbuda" },
  { iso: "AR", dialCode: "+54", fallbackName: "Argentina" },
  { iso: "AM", dialCode: "+374", fallbackName: "Armenia" },
  { iso: "AW", dialCode: "+297", fallbackName: "Aruba" },
  { iso: "AU", dialCode: "+61", fallbackName: "Australia", priority: 1 },
  { iso: "AT", dialCode: "+43", fallbackName: "Austria" },
  { iso: "AZ", dialCode: "+994", fallbackName: "Azerbaijan" },
  { iso: "BS", dialCode: "+1", fallbackName: "Bahamas" },
  { iso: "BH", dialCode: "+973", fallbackName: "Bahrain" },
  { iso: "BD", dialCode: "+880", fallbackName: "Bangladesh" },
  { iso: "BB", dialCode: "+1", fallbackName: "Barbados" },
  { iso: "BY", dialCode: "+375", fallbackName: "Belarus" },
  { iso: "BE", dialCode: "+32", fallbackName: "Belgium" },
  { iso: "BZ", dialCode: "+501", fallbackName: "Belize" },
  { iso: "BJ", dialCode: "+229", fallbackName: "Benin" },
  { iso: "BM", dialCode: "+1", fallbackName: "Bermuda" },
  { iso: "BT", dialCode: "+975", fallbackName: "Bhutan" },
  { iso: "BO", dialCode: "+591", fallbackName: "Bolivia" },
  { iso: "BQ", dialCode: "+599", fallbackName: "Caribbean Netherlands" },
  { iso: "BA", dialCode: "+387", fallbackName: "Bosnia and Herzegovina" },
  { iso: "BW", dialCode: "+267", fallbackName: "Botswana" },
  { iso: "BR", dialCode: "+55", fallbackName: "Brazil" },
  {
    iso: "IO",
    dialCode: "+246",
    fallbackName: "British Indian Ocean Territory",
  },
  { iso: "VG", dialCode: "+1", fallbackName: "British Virgin Islands" },
  { iso: "BN", dialCode: "+673", fallbackName: "Brunei" },
  { iso: "BG", dialCode: "+359", fallbackName: "Bulgaria" },
  { iso: "BF", dialCode: "+226", fallbackName: "Burkina Faso" },
  { iso: "BI", dialCode: "+257", fallbackName: "Burundi" },
  { iso: "CV", dialCode: "+238", fallbackName: "Cabo Verde" },
  { iso: "KH", dialCode: "+855", fallbackName: "Cambodia" },
  { iso: "CM", dialCode: "+237", fallbackName: "Cameroon" },
  { iso: "CA", dialCode: "+1", fallbackName: "Canada", priority: 2 },
  { iso: "KY", dialCode: "+1", fallbackName: "Cayman Islands" },
  { iso: "CF", dialCode: "+236", fallbackName: "Central African Republic" },
  { iso: "TD", dialCode: "+235", fallbackName: "Chad" },
  { iso: "CL", dialCode: "+56", fallbackName: "Chile" },
  { iso: "CN", dialCode: "+86", fallbackName: "China" },
  { iso: "CX", dialCode: "+61", fallbackName: "Christmas Island" },
  { iso: "CC", dialCode: "+61", fallbackName: "Cocos (Keeling) Islands" },
  { iso: "CO", dialCode: "+57", fallbackName: "Colombia" },
  { iso: "KM", dialCode: "+269", fallbackName: "Comoros" },
  { iso: "CG", dialCode: "+242", fallbackName: "Congo" },
  { iso: "CD", dialCode: "+243", fallbackName: "Congo (DRC)" },
  { iso: "CK", dialCode: "+682", fallbackName: "Cook Islands" },
  { iso: "CR", dialCode: "+506", fallbackName: "Costa Rica" },
  { iso: "CI", dialCode: "+225", fallbackName: "Côte d'Ivoire" },
  { iso: "HR", dialCode: "+385", fallbackName: "Croatia" },
  { iso: "CU", dialCode: "+53", fallbackName: "Cuba" },
  { iso: "CW", dialCode: "+599", fallbackName: "Curaçao" },
  { iso: "CY", dialCode: "+357", fallbackName: "Cyprus" },
  { iso: "CZ", dialCode: "+420", fallbackName: "Czechia" },
  { iso: "DK", dialCode: "+45", fallbackName: "Denmark" },
  { iso: "DJ", dialCode: "+253", fallbackName: "Djibouti" },
  { iso: "DM", dialCode: "+1", fallbackName: "Dominica" },
  { iso: "DO", dialCode: "+1", fallbackName: "Dominican Republic" },
  { iso: "EC", dialCode: "+593", fallbackName: "Ecuador" },
  { iso: "EG", dialCode: "+20", fallbackName: "Egypt" },
  { iso: "SV", dialCode: "+503", fallbackName: "El Salvador" },
  { iso: "GQ", dialCode: "+240", fallbackName: "Equatorial Guinea" },
  { iso: "ER", dialCode: "+291", fallbackName: "Eritrea" },
  { iso: "EE", dialCode: "+372", fallbackName: "Estonia" },
  { iso: "SZ", dialCode: "+268", fallbackName: "Eswatini" },
  { iso: "ET", dialCode: "+251", fallbackName: "Ethiopia" },
  { iso: "FK", dialCode: "+500", fallbackName: "Falkland Islands" },
  { iso: "FO", dialCode: "+298", fallbackName: "Faroe Islands" },
  { iso: "FJ", dialCode: "+679", fallbackName: "Fiji" },
  { iso: "FI", dialCode: "+358", fallbackName: "Finland", priority: 1 },
  { iso: "FR", dialCode: "+33", fallbackName: "France" },
  { iso: "GF", dialCode: "+594", fallbackName: "French Guiana" },
  { iso: "PF", dialCode: "+689", fallbackName: "French Polynesia" },
  { iso: "GA", dialCode: "+241", fallbackName: "Gabon" },
  { iso: "GM", dialCode: "+220", fallbackName: "Gambia" },
  { iso: "GE", dialCode: "+995", fallbackName: "Georgia" },
  { iso: "DE", dialCode: "+49", fallbackName: "Germany" },
  { iso: "GH", dialCode: "+233", fallbackName: "Ghana" },
  { iso: "GI", dialCode: "+350", fallbackName: "Gibraltar" },
  { iso: "GR", dialCode: "+30", fallbackName: "Greece" },
  { iso: "GL", dialCode: "+299", fallbackName: "Greenland" },
  { iso: "GD", dialCode: "+1", fallbackName: "Grenada" },
  { iso: "GP", dialCode: "+590", fallbackName: "Guadeloupe", priority: 1 },
  { iso: "GU", dialCode: "+1", fallbackName: "Guam" },
  { iso: "GT", dialCode: "+502", fallbackName: "Guatemala" },
  { iso: "GG", dialCode: "+44", fallbackName: "Guernsey" },
  { iso: "GN", dialCode: "+224", fallbackName: "Guinea" },
  { iso: "GW", dialCode: "+245", fallbackName: "Guinea-Bissau" },
  { iso: "GY", dialCode: "+592", fallbackName: "Guyana" },
  { iso: "HT", dialCode: "+509", fallbackName: "Haiti" },
  { iso: "HN", dialCode: "+504", fallbackName: "Honduras" },
  { iso: "HK", dialCode: "+852", fallbackName: "Hong Kong" },
  { iso: "HU", dialCode: "+36", fallbackName: "Hungary" },
  { iso: "IS", dialCode: "+354", fallbackName: "Iceland" },
  { iso: "IN", dialCode: "+91", fallbackName: "India" },
  { iso: "ID", dialCode: "+62", fallbackName: "Indonesia" },
  { iso: "IR", dialCode: "+98", fallbackName: "Iran" },
  { iso: "IQ", dialCode: "+964", fallbackName: "Iraq" },
  { iso: "IE", dialCode: "+353", fallbackName: "Ireland" },
  { iso: "IM", dialCode: "+44", fallbackName: "Isle of Man" },
  { iso: "IL", dialCode: "+972", fallbackName: "Israel" },
  { iso: "IT", dialCode: "+39", fallbackName: "Italy", keepLeadingZero: true },
  { iso: "JM", dialCode: "+1", fallbackName: "Jamaica" },
  { iso: "JP", dialCode: "+81", fallbackName: "Japan" },
  { iso: "JE", dialCode: "+44", fallbackName: "Jersey" },
  { iso: "JO", dialCode: "+962", fallbackName: "Jordan" },
  { iso: "KZ", dialCode: "+7", fallbackName: "Kazakhstan" },
  { iso: "KE", dialCode: "+254", fallbackName: "Kenya" },
  { iso: "KI", dialCode: "+686", fallbackName: "Kiribati" },
  { iso: "KP", dialCode: "+850", fallbackName: "North Korea" },
  { iso: "KR", dialCode: "+82", fallbackName: "South Korea" },
  { iso: "XK", dialCode: "+383", fallbackName: "Kosovo" },
  { iso: "KW", dialCode: "+965", fallbackName: "Kuwait" },
  { iso: "KG", dialCode: "+996", fallbackName: "Kyrgyzstan" },
  { iso: "LA", dialCode: "+856", fallbackName: "Laos" },
  { iso: "LV", dialCode: "+371", fallbackName: "Latvia" },
  { iso: "LB", dialCode: "+961", fallbackName: "Lebanon" },
  { iso: "LS", dialCode: "+266", fallbackName: "Lesotho" },
  { iso: "LR", dialCode: "+231", fallbackName: "Liberia" },
  { iso: "LY", dialCode: "+218", fallbackName: "Libya" },
  { iso: "LI", dialCode: "+423", fallbackName: "Liechtenstein" },
  { iso: "LT", dialCode: "+370", fallbackName: "Lithuania" },
  { iso: "LU", dialCode: "+352", fallbackName: "Luxembourg" },
  { iso: "MO", dialCode: "+853", fallbackName: "Macau" },
  { iso: "MG", dialCode: "+261", fallbackName: "Madagascar" },
  { iso: "MW", dialCode: "+265", fallbackName: "Malawi" },
  { iso: "MY", dialCode: "+60", fallbackName: "Malaysia" },
  { iso: "MV", dialCode: "+960", fallbackName: "Maldives" },
  { iso: "ML", dialCode: "+223", fallbackName: "Mali" },
  { iso: "MT", dialCode: "+356", fallbackName: "Malta" },
  { iso: "MH", dialCode: "+692", fallbackName: "Marshall Islands" },
  { iso: "MQ", dialCode: "+596", fallbackName: "Martinique" },
  { iso: "MR", dialCode: "+222", fallbackName: "Mauritania" },
  { iso: "MU", dialCode: "+230", fallbackName: "Mauritius" },
  { iso: "YT", dialCode: "+262", fallbackName: "Mayotte" },
  { iso: "MX", dialCode: "+52", fallbackName: "Mexico" },
  { iso: "FM", dialCode: "+691", fallbackName: "Micronesia" },
  { iso: "MD", dialCode: "+373", fallbackName: "Moldova" },
  { iso: "MC", dialCode: "+377", fallbackName: "Monaco" },
  { iso: "MN", dialCode: "+976", fallbackName: "Mongolia" },
  { iso: "ME", dialCode: "+382", fallbackName: "Montenegro" },
  { iso: "MS", dialCode: "+1", fallbackName: "Montserrat" },
  { iso: "MA", dialCode: "+212", fallbackName: "Morocco", priority: 1 },
  { iso: "MZ", dialCode: "+258", fallbackName: "Mozambique" },
  { iso: "MM", dialCode: "+95", fallbackName: "Myanmar" },
  { iso: "NA", dialCode: "+264", fallbackName: "Namibia" },
  { iso: "NR", dialCode: "+674", fallbackName: "Nauru" },
  { iso: "NP", dialCode: "+977", fallbackName: "Nepal" },
  { iso: "NL", dialCode: "+31", fallbackName: "Netherlands" },
  { iso: "NC", dialCode: "+687", fallbackName: "New Caledonia" },
  { iso: "NZ", dialCode: "+64", fallbackName: "New Zealand" },
  { iso: "NI", dialCode: "+505", fallbackName: "Nicaragua" },
  { iso: "NE", dialCode: "+227", fallbackName: "Niger" },
  { iso: "NG", dialCode: "+234", fallbackName: "Nigeria" },
  { iso: "NU", dialCode: "+683", fallbackName: "Niue" },
  { iso: "NF", dialCode: "+672", fallbackName: "Norfolk Island" },
  { iso: "MK", dialCode: "+389", fallbackName: "North Macedonia" },
  { iso: "MP", dialCode: "+1", fallbackName: "Northern Mariana Islands" },
  { iso: "NO", dialCode: "+47", fallbackName: "Norway", priority: 1 },
  { iso: "OM", dialCode: "+968", fallbackName: "Oman" },
  { iso: "PK", dialCode: "+92", fallbackName: "Pakistan" },
  { iso: "PW", dialCode: "+680", fallbackName: "Palau" },
  { iso: "PS", dialCode: "+970", fallbackName: "Palestine" },
  { iso: "PA", dialCode: "+507", fallbackName: "Panama" },
  { iso: "PG", dialCode: "+675", fallbackName: "Papua New Guinea" },
  { iso: "PY", dialCode: "+595", fallbackName: "Paraguay" },
  { iso: "PE", dialCode: "+51", fallbackName: "Peru" },
  { iso: "PH", dialCode: "+63", fallbackName: "Philippines" },
  { iso: "PL", dialCode: "+48", fallbackName: "Poland" },
  { iso: "PT", dialCode: "+351", fallbackName: "Portugal" },
  { iso: "PR", dialCode: "+1", fallbackName: "Puerto Rico" },
  { iso: "QA", dialCode: "+974", fallbackName: "Qatar" },
  { iso: "RE", dialCode: "+262", fallbackName: "Réunion", priority: 1 },
  { iso: "RO", dialCode: "+40", fallbackName: "Romania" },
  { iso: "RU", dialCode: "+7", fallbackName: "Russia", priority: 1 },
  { iso: "RW", dialCode: "+250", fallbackName: "Rwanda" },
  { iso: "BL", dialCode: "+590", fallbackName: "Saint Barthélemy" },
  { iso: "SH", dialCode: "+290", fallbackName: "Saint Helena" },
  { iso: "KN", dialCode: "+1", fallbackName: "Saint Kitts and Nevis" },
  { iso: "LC", dialCode: "+1", fallbackName: "Saint Lucia" },
  { iso: "MF", dialCode: "+590", fallbackName: "Saint Martin" },
  { iso: "PM", dialCode: "+508", fallbackName: "Saint Pierre and Miquelon" },
  {
    iso: "VC",
    dialCode: "+1",
    fallbackName: "Saint Vincent and the Grenadines",
  },
  { iso: "WS", dialCode: "+685", fallbackName: "Samoa" },
  {
    iso: "SM",
    dialCode: "+378",
    fallbackName: "San Marino",
    keepLeadingZero: true,
  },
  { iso: "ST", dialCode: "+239", fallbackName: "São Tomé and Príncipe" },
  { iso: "SA", dialCode: "+966", fallbackName: "Saudi Arabia" },
  { iso: "SN", dialCode: "+221", fallbackName: "Senegal" },
  { iso: "RS", dialCode: "+381", fallbackName: "Serbia" },
  { iso: "SC", dialCode: "+248", fallbackName: "Seychelles" },
  { iso: "SL", dialCode: "+232", fallbackName: "Sierra Leone" },
  { iso: "SG", dialCode: "+65", fallbackName: "Singapore" },
  { iso: "SX", dialCode: "+1", fallbackName: "Sint Maarten" },
  { iso: "SK", dialCode: "+421", fallbackName: "Slovakia" },
  { iso: "SI", dialCode: "+386", fallbackName: "Slovenia" },
  { iso: "SB", dialCode: "+677", fallbackName: "Solomon Islands" },
  { iso: "SO", dialCode: "+252", fallbackName: "Somalia" },
  { iso: "ZA", dialCode: "+27", fallbackName: "South Africa" },
  { iso: "SS", dialCode: "+211", fallbackName: "South Sudan" },
  { iso: "ES", dialCode: "+34", fallbackName: "Spain" },
  { iso: "LK", dialCode: "+94", fallbackName: "Sri Lanka" },
  { iso: "SD", dialCode: "+249", fallbackName: "Sudan" },
  { iso: "SR", dialCode: "+597", fallbackName: "Suriname" },
  { iso: "SJ", dialCode: "+47", fallbackName: "Svalbard and Jan Mayen" },
  { iso: "SE", dialCode: "+46", fallbackName: "Sweden" },
  { iso: "CH", dialCode: "+41", fallbackName: "Switzerland" },
  { iso: "SY", dialCode: "+963", fallbackName: "Syria" },
  { iso: "TW", dialCode: "+886", fallbackName: "Taiwan" },
  { iso: "TJ", dialCode: "+992", fallbackName: "Tajikistan" },
  { iso: "TZ", dialCode: "+255", fallbackName: "Tanzania" },
  { iso: "TH", dialCode: "+66", fallbackName: "Thailand" },
  { iso: "TL", dialCode: "+670", fallbackName: "Timor-Leste" },
  { iso: "TG", dialCode: "+228", fallbackName: "Togo" },
  { iso: "TK", dialCode: "+690", fallbackName: "Tokelau" },
  { iso: "TO", dialCode: "+676", fallbackName: "Tonga" },
  { iso: "TT", dialCode: "+1", fallbackName: "Trinidad and Tobago" },
  { iso: "TN", dialCode: "+216", fallbackName: "Tunisia" },
  { iso: "TR", dialCode: "+90", fallbackName: "Turkey" },
  { iso: "TM", dialCode: "+993", fallbackName: "Turkmenistan" },
  { iso: "TC", dialCode: "+1", fallbackName: "Turks and Caicos Islands" },
  { iso: "TV", dialCode: "+688", fallbackName: "Tuvalu" },
  { iso: "UG", dialCode: "+256", fallbackName: "Uganda" },
  { iso: "UA", dialCode: "+380", fallbackName: "Ukraine" },
  { iso: "AE", dialCode: "+971", fallbackName: "United Arab Emirates" },
  { iso: "GB", dialCode: "+44", fallbackName: "United Kingdom", priority: 1 },
  { iso: "US", dialCode: "+1", fallbackName: "United States", priority: 1 },
  { iso: "VI", dialCode: "+1", fallbackName: "U.S. Virgin Islands" },
  { iso: "UY", dialCode: "+598", fallbackName: "Uruguay" },
  { iso: "UZ", dialCode: "+998", fallbackName: "Uzbekistan" },
  { iso: "VU", dialCode: "+678", fallbackName: "Vanuatu" },
  {
    iso: "VA",
    dialCode: "+39",
    fallbackName: "Vatican City",
    keepLeadingZero: true,
  },
  { iso: "VE", dialCode: "+58", fallbackName: "Venezuela" },
  { iso: "VN", dialCode: "+84", fallbackName: "Vietnam" },
  { iso: "WF", dialCode: "+681", fallbackName: "Wallis and Futuna" },
  { iso: "EH", dialCode: "+212", fallbackName: "Western Sahara" },
  { iso: "YE", dialCode: "+967", fallbackName: "Yemen" },
  { iso: "ZM", dialCode: "+260", fallbackName: "Zambia" },
  { iso: "ZW", dialCode: "+263", fallbackName: "Zimbabwe" },
];

export function getCountryByIso(iso: string): CountryDialCode {
  const upper = iso.trim().toUpperCase();

  return (
    COUNTRY_DIAL_CODES.find((country) => country.iso === upper) ??
    COUNTRY_DIAL_CODES.find((country) => country.iso === "FR")!
  );
}

export function getSortedCountryGroups(locale: string): {
  popular: LocalizedCountry[];
  others: LocalizedCountry[];
} {
  let displayNames: Intl.DisplayNames | null = null;

  try {
    if (typeof Intl !== "undefined" && "DisplayNames" in Intl) {
      displayNames = new Intl.DisplayNames([locale], { type: "region" });
    }
  } catch {
    displayNames = null;
  }

  let collator: Intl.Collator | null = null;

  try {
    if (typeof Intl !== "undefined" && "Collator" in Intl) {
      collator = new Intl.Collator(locale, { sensitivity: "base" });
    }
  } catch {
    collator = null;
  }

  const localize = (country: CountryDialCode): LocalizedCountry => {
    let localizedName: string | undefined;

    try {
      localizedName = displayNames?.of(country.iso);
    } catch {
      localizedName = undefined;
    }

    return {
      ...country,
      name: localizedName || country.fallbackName,
    };
  };

  const pinnedSet = new Set<string>(PINNED_COUNTRY_ISOS);
  const popular = PINNED_COUNTRY_ISOS.map((iso) =>
    localize(getCountryByIso(iso)),
  );
  const others = COUNTRY_DIAL_CODES.filter(
    (country) => !pinnedSet.has(country.iso),
  )
    .map(localize)
    .sort((a, b) =>
      collator
        ? collator.compare(a.name, b.name)
        : a.name.localeCompare(b.name),
    );

  return { popular, others };
}

export function extractInternationalPrefix(
  raw: string,
  preferredIso: string,
): { iso: string; nationalNumber: string } | null {
  const trimmed = raw.trim();

  if (!trimmed) return null;

  let normalizedPrefix = "";

  if (trimmed.startsWith("+")) {
    normalizedPrefix = trimmed;
  } else if (trimmed.startsWith("00")) {
    normalizedPrefix = `+${trimmed.slice(2)}`;
  } else {
    return null;
  }

  // Extract leading '+' followed by digits and optional separators to locate dial code
  const digitsOnly = normalizedPrefix.slice(1).replace(/\D/g, "");

  if (!digitsOnly) return null;

  const preferredUpper = preferredIso.trim().toUpperCase();

  // Sort candidates by longest dial code first, then preferredIso, then priority
  const candidates = [...COUNTRY_DIAL_CODES]
    .filter((country) => digitsOnly.startsWith(country.dialCode.slice(1)))
    .sort((a, b) => {
      const lenDiff = b.dialCode.length - a.dialCode.length;

      if (lenDiff !== 0) return lenDiff;

      const aPreferred = a.iso === preferredUpper ? 0 : 1;
      const bPreferred = b.iso === preferredUpper ? 0 : 1;

      if (aPreferred !== bPreferred) return aPreferred - bPreferred;

      return (a.priority ?? 99) - (b.priority ?? 99);
    });

  const match = candidates[0];

  if (!match) return null;

  const codeDigits = match.dialCode.slice(1);
  // Walk the normalizedPrefix string past '+' and `codeDigits.length` digits
  let seenDigits = 0;
  let cutIndex = 1;

  while (cutIndex < normalizedPrefix.length && seenDigits < codeDigits.length) {
    if (/\d/.test(normalizedPrefix[cutIndex])) {
      seenDigits += 1;
    }
    cutIndex += 1;
  }

  const afterCode = normalizedPrefix.slice(cutIndex);
  const nationalDigitsCount = (afterCode.match(/\d/g) ?? []).length;

  if (nationalDigitsCount === 0) return null;

  const hasSeparatorAfterCode = /^[\s\-().]+/.test(afterCode);

  if (!hasSeparatorAfterCode && nationalDigitsCount < 6) {
    return null;
  }

  const nationalNumber = afterCode.replace(/^[\s\-().]+/, "").trim();

  return {
    iso: match.iso,
    nationalNumber,
  };
}

export function formatFullPhoneNumber(iso: string, rawPhone: string): string {
  const trimmed = rawPhone.trim();

  if (!trimmed) return "";

  if (trimmed.startsWith("+")) {
    return trimmed.replace(/\s+/g, " ");
  }

  if (trimmed.startsWith("00")) {
    return `+${trimmed.slice(2).trim()}`.replace(/\s+/g, " ");
  }

  const country = getCountryByIso(iso);
  let national = trimmed;

  if (!country.keepLeadingZero) {
    national = national.replace(/^(?:\(0\)|0)(?=\s*\d)/, "");
  }

  const cleanedNational = national.replace(/\s+/g, " ").trim();

  return cleanedNational
    ? `${country.dialCode} ${cleanedNational}`
    : country.dialCode;
}

export function countPhoneDigits(phone: string): number {
  return (phone.match(/\d/g) ?? []).length;
}
