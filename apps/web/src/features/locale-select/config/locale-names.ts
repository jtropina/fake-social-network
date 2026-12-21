import type { Locale } from "@/shared/i18n";

/** Each language by its own name, the same in every interface language */
export const LOCALE_NAMES = {
  en: "English",
  ru: "Русский",
} as const satisfies Record<Locale, string>;
