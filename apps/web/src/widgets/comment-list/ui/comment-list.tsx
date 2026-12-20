import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ComponentProps, useId } from "react";
import { EmptyState } from "@/shared/ui/empty-state";
import { CommentItem } from "./comment-item";

export function CommentList({
  comments,
}: {
  comments: readonly ComponentProps<typeof CommentItem>[];
}) {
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
            <li key={entry.comment.id} className="py-list-item-divided">
              <CommentItem {...entry} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
