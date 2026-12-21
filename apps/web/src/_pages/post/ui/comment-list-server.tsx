import { getTranslations } from "next-intl/server";
import type { Comment } from "@/entities/comment";
import type { fetchPostComments } from "@/shared/api/index.server";
import { ErrorFallback } from "@/shared/ui/error-fallback";
import { CommentListClient } from "./comment-list-client";
import type { CommentEntry } from "./just-posted-comments-provider";

/** Makes every comment author a guest, until registered users are matched by email. */
function toGuestComments(comments: readonly Comment[]): CommentEntry[] {
  return comments.map((comment) => ({
    comment,
    author: { type: "guest", email: comment.email },
  }));
}

type CommentListServerProps = {
  commentsPromise: ReturnType<typeof fetchPostComments>;
};

/**
 * Waits for the comments of a post
 * - A failed request shows a placeholder with a retry above the just posted
 *   comments.
 */
export async function CommentListServer({
  commentsPromise,
}: CommentListServerProps) {
  const t = await getTranslations();
  const comments = await commentsPromise;

  return (
    <div className="grid gap-form">
      {!comments.ok && (
        <ErrorFallback
          title={t("CommentList.apiError.title")}
          text={t("CommentList.apiError.text")}
          retryLabel={t("Error.retry")}
        />
      )}
      {/* The same place in both cases: a retry keeps the list mounted */}
      <CommentListClient
        loadedComments={
          comments.ok ? toGuestComments(comments.value) : undefined
        }
      />
    </div>
  );
}
