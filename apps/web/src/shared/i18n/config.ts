/** Interface languages. Addresses carry no locale: a cookie picks it. */
export const LOCALES = ["en", "ru"] as const;

export type Locale = (typeof LOCALES)[number];

/** Language without a cookie or with an unknown one */
export const DEFAULT_LOCALE = "en" satisfies Locale;

/** Cookie with the chosen language (the name next-intl uses) */
export const LOCALE_COOKIE = "NEXT_LOCALE";

/** Dates render the same on any server and in any browser. */
export const TIME_ZONE = "UTC";
