import { DEFAULT_LOCALE, type Locale, LOCALES } from "./config";

// One Accept-Language entry (RFC 9110, language range from RFC 4647), groups:
// 1. primary subtag, missing for the wildcard
// 2. q value, missing means 1
// Groups aren't named: the compiler targets ES2017, which lacks them.
const ACCEPT_LANGUAGE_ENTRY =
  /^(?:\*|([a-z]{1,8})(?:-[a-z\d]{1,8})*)(?:[ \t]*;[ \t]*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i;

/**
 * Check that a value is a supported locale.
 * @param value - any value, e.g. a cookie
 */
export function isLocale(value: unknown): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/**
 * Get the supported locale the browser prefers.
 * - Higher weight first, header order for equal weights
 * - Matches by primary subtag, ignoring case (ru-RU is ru)
 * - Skips the wildcard, weight 0 and malformed entries
 * @param acceptLanguage - Accept-Language header, null without it
 * @returns undefined when no supported locale is acceptable
 */
export function parseAcceptLanguage(
  acceptLanguage: string | null,
): Locale | undefined {
  return (acceptLanguage ?? "")
    .split(",")
    .flatMap((entry) => {
      const [, language, weight = "1"] =
        ACCEPT_LANGUAGE_ENTRY.exec(entry.trim()) ?? [];
      return language === undefined
        ? []
        : [{ language: language.toLowerCase(), weight: Number(weight) }];
    })
    .filter(({ weight }) => weight > 0)
    .toSorted((first, second) => second.weight - first.weight)
    .map(({ language }) => language)
    .find((language) => isLocale(language));
}

/**
 * Get the locale of a request.
 * @param cookie - cookie value, undefined without the cookie
 * @param acceptLanguage - Accept-Language header, null without it
 * @returns the cookie locale, else the browser one, else the default
 */
export function parseLocale(
  cookie: string | undefined,
  acceptLanguage: string | null,
): Locale {
  return isLocale(cookie)
    ? cookie
    : (parseAcceptLanguage(acceptLanguage) ?? DEFAULT_LOCALE);
}
