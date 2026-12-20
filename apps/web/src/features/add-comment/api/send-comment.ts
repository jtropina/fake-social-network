import type { Comment } from "@/entities/comment";
import type { Post } from "@/entities/post";
import type { User } from "@/entities/user";

import {
  MOCK_SEND_COMMENT_DELAY_MS,
  MOCK_SEND_COMMENT_FAILURE_WORD,
} from "../config/send-comment";

/**
 * New comment as the form sends it
 * @prop postId - post to comment on
 * @prop title - comment title
 * @prop email - author's email from their profile
 */
export type SendCommentInput = Pick<Comment, "title" | "body"> & {
  postId: Post["id"];
  email: User["email"];
};

export type SendCommentErrorCode = "comment_not_sent";

export type SendCommentResult =
  { ok: true; comment: Comment } | { ok: false; error: SendCommentErrorCode };

/**
 * First id of a new comment
 * - JSONPlaceholder gives 501 to every new comment: the same id would repeat
 *   as a React key, so each imitated comment gets the next one
 */
let nextCommentId = 501;

/**
 * Check the title for the failure word: whole word, any case
 * @param title - comment title
 */
function hasFailureWord(title: string): boolean {
  return title
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .includes(MOCK_SEND_COMMENT_FAILURE_WORD.toLowerCase());
}

/**
 * Send a new comment (POST-5)
 * - Imitation: no request, the answer comes after a delay. To be replaced by
 *   an adapter for `POST /posts/{id}/comments` with the same signature.
 * - Fails with `comment_not_sent` when the title has the failure word (to
 *   show the error on demand)
 * - The new comment echoes the post, the email, the trimmed title and text
 * - An abort rejects with the signal's reason, like `fetch`
 * @param input - new comment
 * @param options - `signal` to cancel the sending
 */
export function sendComment(
  input: SendCommentInput,
  options: { signal?: AbortSignal } = {},
): Promise<SendCommentResult> {
  const { signal } = options;

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const abort = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      const title = input.title.trim();
      resolve(
        hasFailureWord(title)
          ? { ok: false, error: "comment_not_sent" }
          : {
              ok: true,
              comment: {
                postId: input.postId,
                id: nextCommentId++,
                title,
                email: input.email,
                body: input.body.trim(),
              },
            },
      );
    }, MOCK_SEND_COMMENT_DELAY_MS);

    signal?.addEventListener("abort", abort, { once: true });
  });
}
