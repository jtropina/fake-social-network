import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ComponentProps, useId } from "react";
import type { Comment } from "@/entities/comment";
import { EmptyState } from "@/shared/ui/empty-state";
import type { CommentItem } from "./comment-item";
import { CommentListItem } from "./comment-list-item";

type CommentListProps = {
  comments: readonly ComponentProps<typeof CommentItem>[];
  postedCommentId?: Comment["id"];
};

/**
 * @param postedCommentId - the latest comment the user posted: it gets focus
 * and a fading highlight when it appears
 */
export function CommentList({ comments, postedCommentId }: CommentListProps) {
  const t = useTranslations("CommentList");
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="sr-only">
        {t("heading")}
      </h2>
      {comments.length === 0 ? (
        <div className="border-t border-border-light px-card-inline pt-40 pb-16">
          <EmptyState
            icon={<MessageCircle />}
            title={t("emptyTitle")}
            subtitle={t("emptyText")}
          />
        </div>
      ) : (
        <ul className="divide-y divide-border-light">
          {comments.map((entry) => (
            <CommentListItem
              key={entry.comment.id}
              {...entry}
              isPosted={entry.comment.id === postedCommentId}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
