/**
 * Interface languages.
 * Addresses carry no locale: a cookie or the browser picks it.
 */
export const LOCALES = ["en", "ru"] as const;

export type Locale = (typeof LOCALES)[number];

/** Language when neither the cookie nor the browser gives a supported one */
export const DEFAULT_LOCALE = "en" satisfies Locale;

/** Cookie with the chosen language (the name next-intl uses) */
export const LOCALE_COOKIE = "NEXT_LOCALE";

/** Dates render the same on any server and in any browser. */
export const TIME_ZONE = "UTC";
