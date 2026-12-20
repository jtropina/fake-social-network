import { cookies } from "next/headers";

import { currentUser } from "../model/user";

/** The fake session cookie (holds the current user's id, the server stores no sessions) */
export const SESSION_COOKIE = "session";

const SESSION_COOKIE_VALUE = String(currentUser.id);

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

/** Logs the browser in as the current user: sets the session cookie. */
export async function startSession(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, SESSION_COOKIE_VALUE, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });
}

/** Logs the browser out: deletes the session cookie. */
export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Checks that the browser sent the session cookie of the current user. */
export async function hasSession(): Promise<boolean> {
  return (await cookies()).get(SESSION_COOKIE)?.value === SESSION_COOKIE_VALUE;
}
