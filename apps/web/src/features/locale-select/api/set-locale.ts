"use server";

import { cookies } from "next/headers";

import { isLocale, LOCALE_COOKIE } from "@/shared/i18n";

const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export type SetLocaleResult =
  { ok: true } | { ok: false; error: "invalid_locale" };

/**
 * Remember the interface language in a cookie.
 * - A changed cookie makes Next.js re-render the current page in the same
 *   response and drop the router cache (no router.refresh() needed).
 * @param locale - unchecked value from the browser
 */
export async function setLocale(locale: unknown): Promise<SetLocaleResult> {
  if (!isLocale(locale)) {
    return { ok: false, error: "invalid_locale" };
  }
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    sameSite: "lax",
    maxAge: LOCALE_COOKIE_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });
  return { ok: true };
}
