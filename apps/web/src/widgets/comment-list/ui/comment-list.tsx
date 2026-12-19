import { MessageCircle } from "lucide-react";
import { type ComponentProps, useId } from "react";
import { EmptyState } from "@/shared/ui/empty-state";
import { CommentItem } from "./comment-item";
import { commentListStrings } from "./strings";

export function CommentList({
  comments,
}: {
  comments: readonly ComponentProps<typeof CommentItem>[];
}) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="sr-only">
        {commentListStrings.heading}
      </h2>
      {comments.length === 0 ? (
        <div className="border-t border-border-light px-card-inline pt-40 pb-16">
          <EmptyState
            icon={<MessageCircle />}
            title={commentListStrings.emptyTitle}
            subtitle={commentListStrings.emptyText}
          />
        </div>
      ) : (
        <ul className="divide-y divide-border-light">
          {comments.map((entry) => (
            <li key={entry.comment.id} className="py-list-item-divided">
              <CommentItem {...entry} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
