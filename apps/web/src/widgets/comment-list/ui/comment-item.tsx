import type { ComponentProps } from "react";
import type { Comment } from "@/entities/comment";
import { UserBadge } from "@/entities/user";

/**
 * Author, then the comment title and text indented to the name
 * @param comment - `comment.name` is the comment title, not the author's name
 */
export function CommentItem({
  comment,
  author,
}: {
  comment: Comment;
  author: ComponentProps<typeof UserBadge>;
}) {
  return (
    <article>
      <div className="flex items-start justify-between gap-12">
        <UserBadge {...author} />
      </div>
      <div className="ps-[calc(var(--size-avatar-medium)+var(--spacing-8))]">
        <h3 className="mt-8 max-w-prose text-lg font-bold text-pretty">
          {comment.name}
        </h3>
        <p className="mt-4 max-w-prose wrap-break-word text-pretty">
          {comment.body}
        </p>
      </div>
    </article>
  );
}
