import { z } from "zod";

import type { Comment } from "@/entities/comment";
import { toSafeText } from "@/shared/lib/text";

import { COMMENT_TEXT_MIN_LENGTH } from "../config/comment-form";

/**
 * Dictionary keys of the "required" error, by form field (POST-5).
 * - Keys are fields of `Comment`.
 * - Values are translated as `errors.<key>` in the `CommentForm` namespace.
 */
const REQUIRED_ERROR_KEYS = {
  title: "nameRequired",
  body: "bodyRequired",
  email: "emailRequired",
} as const satisfies Partial<Record<keyof Comment, string>>;

// Dictionary keys of errors that read the same in every field
const TEXT_ERROR_KEYS = ["tooShort", "linkNotAllowed"] as const;

// emailRegistered comes only from the server: the browser doesn't know the users
const EMAIL_ERROR_KEYS = ["emailInvalid", "emailRegistered"] as const;

type CommentFormField = keyof typeof REQUIRED_ERROR_KEYS;

export type CommentFormErrorKey =
  | (typeof REQUIRED_ERROR_KEYS)[CommentFormField]
  | (typeof TEXT_ERROR_KEYS)[number]
  | (typeof EMAIL_ERROR_KEYS)[number];

const ERROR_KEYS: readonly CommentFormErrorKey[] = [
  ...Object.values(REQUIRED_ERROR_KEYS),
  ...TEXT_ERROR_KEYS,
  ...EMAIL_ERROR_KEYS,
];

/**
 * Clickable link: a scheme with an address (`https://example.com`,
 * `mailto:a@b.c`) or `www.` with an address
 * - A space after the scheme or `www.` breaks the link, so it's allowed
 */
const LINK_PATTERN = /\b(?:[a-z][\d+.a-z-]*:\/\/|mailto:|www\.)\S/iu;

/**
 * Create a schema of comment text: safe, trimmed, required, long enough, no links.
 * - normalize() joins a letter and its accent into one character
 *   ("e\u0301" -> "é")
 * - toSafeText() removes hidden chars: control (\n, \r, etc.), bidirectional
 *   (Right-to-Left text mark), zero-width
 * - toSafeText() turns all line break types into `\n`
 * - Checks go in this order, the first failed one is shown.
 * @param requiredError - dictionary key for a missing, non-string or blank value
 */
function createTextSchema(requiredError: CommentFormErrorKey) {
  return z
    .string({ error: requiredError })
    .normalize()
    .overwrite(toSafeText)
    .trim()
    .min(1, { error: requiredError })
    .min(COMMENT_TEXT_MIN_LENGTH, { error: "tooShort" })
    .refine((text) => !LINK_PATTERN.test(text), { error: "linkNotAllowed" });
}

// The longest address that mail servers accept (RFC 5321)
const EMAIL_MAX_LENGTH = 254;

/** Email of a guest: without hidden characters, trimmed, required, valid. */
const emailSchema = z
  .string({ error: REQUIRED_ERROR_KEYS.email })
  .overwrite(toSafeText)
  .trim()
  .min(1, { error: REQUIRED_ERROR_KEYS.email })
  .max(EMAIL_MAX_LENGTH, { error: "emailInvalid" })
  .regex(z.regexes.email, { error: "emailInvalid" });

/**
 * Fields of the comment form.
 * @prop email - only a guest's form has it
 */
export const commentFormSchema = z.object({
  title: createTextSchema(REQUIRED_ERROR_KEYS.title),
  body: createTextSchema(REQUIRED_ERROR_KEYS.body),
  email: emailSchema.exactOptional(),
}) satisfies z.ZodType<Partial<Pick<Comment, CommentFormField>>>;

export type CommentFormValues = z.infer<typeof commentFormSchema>;

export type CommentFormFieldErrors = Partial<
  Record<keyof CommentFormValues, CommentFormErrorKey>
>;

/**
 * Result of `parseCommentForm`.
 * @prop values - trimmed field values
 * @prop fieldErrors - invalid fields and their error dictionary keys
 */
export type CommentFormResult =
  | { ok: true; values: CommentFormValues }
  | { ok: false; fieldErrors: CommentFormFieldErrors };

const COMMENT_FORM_FIELDS = commentFormSchema.keyof().options;

function isCommentFormErrorKey(value: string): value is CommentFormErrorKey {
  return ERROR_KEYS.some((key) => key === value);
}

/**
 * Get the error dictionary key of the first issue.
 * @param issues - issues of one field
 */
function getFirstErrorKey(
  issues: readonly z.core.$ZodIssue[],
): CommentFormErrorKey | null {
  const [firstIssue] = issues;

  if (firstIssue === undefined) {
    return null;
  }

  if (!isCommentFormErrorKey(firstIssue.message)) {
    // Bug: the schema has a rule without a dictionary key
    throw new Error(`Unknown comment form error: ${firstIssue.message}`);
  }

  return firstIssue.message;
}

/**
 * Validate one field (for `validate` of a React Aria `TextField`).
 * @param field - form field
 * @param value - field value as typed
 * @returns error dictionary key, or `null` when valid
 */
export function getCommentFieldError(
  field: keyof CommentFormValues,
  value: string,
): CommentFormErrorKey | null {
  const result = commentFormSchema.shape[field].safeParse(value);

  return result.success ? null : getFirstErrorKey(result.error.issues);
}

/**
 * Validate the whole form, e.g. `Object.fromEntries(new FormData(form))`.
 * - Missing and non-string fields are required errors.
 * @param input - unknown form data
 */
export function parseCommentForm(input: unknown): CommentFormResult {
  // Non-object input has no fields: every field is missing
  const result = commentFormSchema.safeParse(
    typeof input === "object" && input !== null ? input : {},
  );

  if (result.success) {
    return { ok: true, values: result.data };
  }

  const fieldErrors: CommentFormFieldErrors = {};

  for (const field of COMMENT_FORM_FIELDS) {
    const errorKey = getFirstErrorKey(
      result.error.issues.filter((issue) => issue.path[0] === field),
    );

    if (errorKey !== null) {
      fieldErrors[field] = errorKey;
    }
  }

  return { ok: false, fieldErrors };
}
