import { describe, expect, it } from "vitest";

import { DEFAULT_LOCALE, LOCALES } from "./config";
import { isLocale, parseAcceptLanguage, parseLocale } from "./locale";

describe("isLocale", () => {
  it.each(LOCALES)("accepts the supported locale %s", (locale) => {
    expect(isLocale(locale)).toBe(true);
  });

  it.each([undefined, "", "fr", "EN", "en-US", 1])("rejects %o", (value) => {
    expect(isLocale(value)).toBe(false);
  });
});

describe("parseAcceptLanguage", () => {
  it.each([null, "", " "])("returns undefined for %o", (header) => {
    expect(parseAcceptLanguage(header)).toBeUndefined();
  });

  it.each(LOCALES)("returns the supported locale %s", (locale) => {
    expect(parseAcceptLanguage(locale)).toBe(locale);
  });

  it.each([
    ["ru-RU", "ru"],
    ["en-GB", "en"],
    ["zh-Hant-TW, ru-Latn-RU", "ru"],
  ])("matches %s by its primary subtag", (header, locale) => {
    expect(parseAcceptLanguage(header)).toBe(locale);
  });

  it.each([
    ["en;q=0.5, ru;q=0.9", "ru"],
    ["fr, en;q=0.1, ru;q=0.8", "ru"],
    ["en;q=0.001, ru;q=0", "en"],
    ["ru;q=0.5, en", "en"],
  ])("prefers the higher weight in %s", (header, locale) => {
    expect(parseAcceptLanguage(header)).toBe(locale);
  });

  it.each([
    ["ru, en", "ru"],
    ["en, ru", "en"],
    ["ru;q=0.5, en;q=0.500", "ru"],
    ["en;q=1, ru", "en"],
  ])("keeps the header order for equal weights in %s", (header, locale) => {
    expect(parseAcceptLanguage(header)).toBe(locale);
  });

  it.each([
    ["ru;q=0, en;q=0.1", "en"],
    ["en;q=0.000, ru;q=0.2", "ru"],
  ])("skips a language with weight 0 in %s", (header, locale) => {
    expect(parseAcceptLanguage(header)).toBe(locale);
  });

  it("returns undefined when every language has weight 0", () => {
    expect(parseAcceptLanguage("en;q=0, ru;q=0")).toBeUndefined();
  });

  it.each(["fr", "de-DE, fr;q=0.8, ja;q=0.5", "english, russian"])(
    "returns undefined for unsupported languages only: %s",
    (header) => {
      expect(parseAcceptLanguage(header)).toBeUndefined();
    },
  );

  it.each([
    ["RU", "ru"],
    ["En-gB", "en"],
    ["fr, RU;Q=0.5", "ru"],
  ])("ignores the case of %s", (header, locale) => {
    expect(parseAcceptLanguage(header)).toBe(locale);
  });

  it.each([
    ["  ru  ", "ru"],
    ["fr ,\ten-US ; q=0.7 ,ru;q=0.3", "en"],
    ["fr,,ru", "ru"],
  ])("ignores whitespace and empty entries in %o", (header, locale) => {
    expect(parseAcceptLanguage(header)).toBe(locale);
  });

  it.each(["*", "*;q=0.5", "fr, *"])(
    "doesn't match a locale by the wildcard in %s",
    (header) => {
      expect(parseAcceptLanguage(header)).toBeUndefined();
    },
  );

  it("matches a language listed after the wildcard", () => {
    expect(parseAcceptLanguage("*, ru;q=0.5")).toBe("ru");
  });

  it.each([
    ["ru;q=2, en;q=0.1", "en"],
    ["ru;q=1.5, en;q=0.1", "en"],
    ["ru;q=0.1234, en;q=0.1", "en"],
    ["ru;q=-1, en;q=0.1", "en"],
    ["ru;q=, en;q=0.1", "en"],
    ["ru;q=abc, en;q=0.1", "en"],
    ["ru;level=1, en;q=0.1", "en"],
    ["ru;q=0.9;q=0.8, en;q=0.1", "en"],
    ["ru-, en;q=0.1", "en"],
    ["ru_RU, en;q=0.1", "en"],
    ["russianlanguage, en;q=0.1", "en"],
    ["ru en, en-GB;q=0.1", "en"],
  ])("ignores the malformed entry in %s", (header, locale) => {
    expect(parseAcceptLanguage(header)).toBe(locale);
  });
});

describe("parseLocale", () => {
  it.each(LOCALES)("returns the locale %s from the cookie", (locale) => {
    expect(parseLocale(locale, null)).toBe(locale);
  });

  it("prefers the cookie to the browser languages", () => {
    const cookie = "en";

    expect(parseLocale(cookie, "ru")).toBe(cookie);
  });

  it.each([undefined, "", "fr", "EN"])(
    "takes the browser language without a supported cookie: %o",
    (cookie) => {
      expect(parseLocale(cookie, "fr, ru-RU;q=0.5")).toBe("ru");
    },
  );

  it.each([
    [undefined, null],
    ["", ""],
    ["fr", "fr, *"],
    ["EN", "de;q=0.9"],
  ])(
    "falls back to the default locale for the cookie %o and header %o",
    (cookie, acceptLanguage) => {
      expect(parseLocale(cookie, acceptLanguage)).toBe(DEFAULT_LOCALE);
    },
  );
});
