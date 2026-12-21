"use server";

import { z } from "zod";

import type { Comment } from "@/entities/comment";
import { currentUser } from "@/entities/user";
import { hasSession } from "@/entities/user/index.server";
import {
  addPostComment,
  fetchPost,
  isEmailRegistered,
} from "@/shared/api/index.server";
import type { AppError } from "@/shared/lib/errors";
import { err, ok, type Result } from "@/shared/lib/result";

import { SEND_FAILURE_WORD } from "../config/comment-form";
import {
  type CommentFormErrorKey,
  commentFormSchema,
} from "../model/comment-form-schema";

const sendCommentSchema = commentFormSchema.extend({
  postId: z.number().int().positive(),
});

const guestCommentSchema = sendCommentSchema.required({ email: true });

// The email comes from the profile, an email from the browser is dropped
const userCommentSchema = sendCommentSchema
  .omit({ email: true })
  .transform((comment) => ({ ...comment, email: currentUser.email }));

type SentComment = { comment: Omit<Comment, "id">; isGuest: boolean };

/**
 * @prop fieldErrors - only for the email of a registered user
 */
type SendCommentError = Pick<AppError, "code"> & {
  fieldErrors?: {
    email: [Extract<CommentFormErrorKey, "emailRegistered">];
  };
};

/** Checks the title for the failure word: a whole word, any case. */
function hasFailureWord(title: string): boolean {
  return title
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .includes(SEND_FAILURE_WORD);
}

/**
 * Sends a comment of the current user or of a guest to a post.
 * - Anyone can call a server action with any data, so the input is checked here
 *   again, and the session decides who the author is.
 * - A title with the failure word reproduces a sending error on demand:
 *   nothing is requested or sent.
 * - A guest can't use the email of a registered user (ignoring case):
 *   the comment would look like that user's.
 * - The post is checked first: the API accepts a comment to a missing post.
 * - The comment has no id: the API gives every new comment the same one.
 * - Next.js rejects a server action from another site (CSRF protection).
 */
export async function sendComment(
  input: z.input<typeof sendCommentSchema>,
): Promise<Result<SentComment, SendCommentError>> {
  const isGuest = !(await hasSession());
  const parsedInput = isGuest
    ? guestCommentSchema.safeParse(input)
    : userCommentSchema.safeParse(input);
  if (!parsedInput.success) return err({ code: "invalid_input" });

  const { postId, title, body, email } = parsedInput.data;

  if (hasFailureWord(title)) return err({ code: "external_api_unavailable" });

  const [emailResult, postResult] = await Promise.all([
    isGuest ? isEmailRegistered(email) : ok(false),
    fetchPost(postId),
  ]);
  if (!emailResult.ok) return emailResult;
  if (emailResult.value) {
    return err({
      code: "invalid_input",
      fieldErrors: { email: ["emailRegistered"] },
    });
  }
  if (!postResult.ok) return postResult;

  const commentResult = await addPostComment(postId, { title, body, email });
  return commentResult.ok
    ? ok({ comment: commentResult.value, isGuest })
    : commentResult;
}
