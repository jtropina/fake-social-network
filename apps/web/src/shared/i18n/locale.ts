import { DEFAULT_LOCALE, type Locale, LOCALES } from "./config";

/**
 * Check that a value is a supported locale.
 * @param value - any value, e.g. a cookie
 */
export function isLocale(value: unknown): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/**
 * Get the locale from a cookie value.
 * @param value - cookie value, undefined without the cookie
 * @returns the default locale for a missing or unsupported value
 */
export function parseLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
