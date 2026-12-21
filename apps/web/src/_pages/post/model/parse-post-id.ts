import { z } from "zod";

import type { ErrorCode } from "@/shared/lib/errors";
import { err, ok, type Result } from "@/shared/lib/result";

// Only the canonical form: "007" or "1e1" would give the same post a second URL.
const postIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number);

/**
 * Checks the post id from the route.
 * An invalid id means the page doesn't exist, so it gives not_found.
 */
export function parsePostId(
  rawId: string,
): Result<number, { code: Extract<ErrorCode, "not_found"> }> {
  const postId = postIdSchema.safeParse(rawId);
  return postId.success ? ok(postId.data) : err({ code: "not_found" });
}
