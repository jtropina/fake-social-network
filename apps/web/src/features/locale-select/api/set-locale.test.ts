import type { cookies } from "next/headers";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LOCALE_COOKIE, LOCALES } from "@/shared/i18n";

import { setLocale } from "./set-locale";

type CookieStore = Awaited<ReturnType<typeof cookies>>;

const { setCookie } = vi.hoisted(() => ({
  setCookie: vi.fn<CookieStore["set"]>(),
}));

vi.mock("next/headers", () => ({
  cookies: () => Promise.resolve({ set: setCookie }),
}));

const ONE_YEAR_IN_SECONDS = 31_536_000;

afterEach(() => {
  setCookie.mockClear();
  vi.unstubAllEnvs();
});

describe("setLocale", () => {
  it.each(LOCALES)(
    "remembers %s for a year on the whole site",
    async (locale) => {
      await expect(setLocale(locale)).resolves.toEqual({ ok: true });

      expect(setCookie).toHaveBeenCalledExactlyOnceWith(LOCALE_COOKIE, locale, {
        path: "/",
        sameSite: "lax",
        maxAge: ONE_YEAR_IN_SECONDS,
        secure: false,
      });
    },
  );

  it("sends the cookie only over HTTPS in production", async () => {
    vi.stubEnv("NODE_ENV", "production");

    await setLocale("ru");

    expect(setCookie).toHaveBeenCalledWith(
      LOCALE_COOKIE,
      "ru",
      expect.objectContaining({ secure: true }),
    );
  });

  it.each([undefined, null, "", "fr", "EN", "en-US", 1, { locale: "en" }])(
    "rejects %o without changing the cookie",
    async (value) => {
      await expect(setLocale(value)).resolves.toEqual({
        ok: false,
        error: "invalid_locale",
      });

      expect(setCookie).not.toHaveBeenCalled();
    },
  );
});
