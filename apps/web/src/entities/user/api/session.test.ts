import type { cookies } from "next/headers";
import { afterEach, describe, expect, it, vi } from "vitest";

import { currentUser } from "../model/user";
import {
  endSession,
  hasSession,
  SESSION_COOKIE,
  startSession,
} from "./session";

type CookieStore = Awaited<ReturnType<typeof cookies>>;

const { setCookie, deleteCookie, getCookie } = vi.hoisted(() => ({
  setCookie: vi.fn<CookieStore["set"]>(),
  deleteCookie: vi.fn<CookieStore["delete"]>(),
  getCookie: vi.fn<CookieStore["get"]>(),
}));

vi.mock("next/headers", () => ({
  cookies: () =>
    Promise.resolve({ set: setCookie, delete: deleteCookie, get: getCookie }),
}));

const THIRTY_DAYS_IN_SECONDS = 2_592_000;

const CURRENT_USER_ID = String(currentUser.id);

afterEach(() => {
  setCookie.mockClear();
  deleteCookie.mockClear();
  getCookie.mockReset();
  vi.unstubAllEnvs();
});

describe("startSession", () => {
  it("logs the current user in for 30 days on the whole site", async () => {
    await startSession();

    expect(setCookie).toHaveBeenCalledExactlyOnceWith(
      SESSION_COOKIE,
      CURRENT_USER_ID,
      {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        maxAge: THIRTY_DAYS_IN_SECONDS,
        secure: false,
      },
    );
  });

  it("sends the cookie only over HTTPS in production", async () => {
    vi.stubEnv("NODE_ENV", "production");

    await startSession();

    expect(setCookie).toHaveBeenCalledWith(
      SESSION_COOKIE,
      CURRENT_USER_ID,
      expect.objectContaining({ secure: true }),
    );
  });
});

describe("endSession", () => {
  it("deletes the session cookie", async () => {
    await endSession();

    expect(deleteCookie).toHaveBeenCalledExactlyOnceWith(SESSION_COOKIE);
    expect(setCookie).not.toHaveBeenCalled();
  });
});

describe("hasSession", () => {
  it("recognizes the session cookie of the current user", async () => {
    getCookie.mockReturnValue({ name: SESSION_COOKIE, value: CURRENT_USER_ID });

    await expect(hasSession()).resolves.toBe(true);
    expect(getCookie).toHaveBeenCalledWith(SESSION_COOKIE);
  });

  it("rejects a browser without the session cookie", async () => {
    await expect(hasSession()).resolves.toBe(false);
  });

  it.each(["", "2", "1 "])("rejects the session cookie %j", async (value) => {
    getCookie.mockReturnValue({ name: SESSION_COOKIE, value });

    await expect(hasSession()).resolves.toBe(false);
  });
});
