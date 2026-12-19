import { describe, expect, it } from "vitest";

import { DEFAULT_LOCALE, LOCALES } from "./config";
import { isLocale, parseLocale } from "./locale";

describe("isLocale", () => {
  it.each(LOCALES)("accepts the supported locale %s", (locale) => {
    expect(isLocale(locale)).toBe(true);
  });

  it.each([undefined, "", "fr", "EN", "en-US", 1])("rejects %o", (value) => {
    expect(isLocale(value)).toBe(false);
  });
});

describe("parseLocale", () => {
  it.each(LOCALES)("returns the supported locale %s", (locale) => {
    expect(parseLocale(locale)).toBe(locale);
  });

  it.each([undefined, "", "fr", "EN"])(
    "falls back to the default locale for %o",
    (value) => {
      expect(parseLocale(value)).toBe(DEFAULT_LOCALE);
    },
  );
});
