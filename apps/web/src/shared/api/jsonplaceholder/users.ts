import { z } from "zod";

import { ok, type Result } from "@/shared/lib/result";

import type { ExternalApiErrorCode } from "../http/server-fetch";
import { fetchPageFromJsonPlaceholder } from "./client";

/** The only field that the filter needs, the others are dropped. */
const userEmailSchema = z.object({ email: z.string() });

/**
 * `GET /users`, filtered by the email
 * Checks if a user has this email, ignoring case.
 * - `email_like` is a case-insensitive regular expression,
 *   so the email is escaped and matched as a whole (`email` is case-sensitive).
 * - Not cached: visitors type the email,
 *   so bots could fill the cache with any number of answers.
 * @param email - a valid email of a limited length
 */
export async function isEmailRegistered(
  email: string,
): Promise<Result<boolean, ExternalApiErrorCode>> {
  const result = await fetchPageFromJsonPlaceholder("/users", userEmailSchema, {
    page: 1,
    pageSize: 1,
    query: { email_like: `^${RegExp.escape(email)}$` },
    revalidate: 0,
  });
  return result.ok ? ok(result.value.items.length > 0) : result;
}
