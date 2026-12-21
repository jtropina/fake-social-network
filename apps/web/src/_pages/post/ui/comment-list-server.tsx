import { getTranslations } from "next-intl/server";
import type { Comment } from "@/entities/comment";
import { ErrorFallback } from "@/shared/ui/error-fallback";
import type { PostPageState } from "../model/post-page-state";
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
  statePromise: Promise<PostPageState>;
};

/**
 * Waits for the comments of a post
 * - A failed request shows a placeholder with a retry above the just posted
 *   comments. So does an empty answer when it isn't known if the post exists.
 * - A missing post shows nothing: the header shows the not found page.
 */
export async function CommentListServer({
  statePromise,
}: CommentListServerProps) {
  const t = await getTranslations();
  const state = await statePromise;

  if (state.type === "post_not_exist") {
    return null;
  }

  const comments = state.type === "ready" ? state.comments : undefined;

  return (
    <div className="grid gap-form">
      {comments === undefined && (
        <ErrorFallback
          title={t("CommentList.commentsNotLoaded.title")}
          text={t("CommentList.commentsNotLoaded.text")}
          retryLabel={t("Error.retry")}
        />
      )}
      {/* The same place in both cases: a retry keeps the list mounted */}
      <CommentListClient
        loadedComments={comments && toGuestComments(comments)}
      />
    </div>
  );
}
