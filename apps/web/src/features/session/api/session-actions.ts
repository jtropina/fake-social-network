"use server";

import { startSession } from "@/entities/user/index.server";

/**
 * Logs the browser in as the current user (a fake login without a password).
 * - A changed cookie makes Next.js re-render the current page in the same
 *   response (no router.refresh() needed).
 * - Next.js rejects a server action from another site (CSRF protection).
 */
export async function logIn(): Promise<void> {
  await startSession();
}
