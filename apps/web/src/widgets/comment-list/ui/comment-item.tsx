import type { ComponentProps } from "react";
import type { Comment } from "@/entities/comment";
import { UserBadge } from "@/entities/user";

type CommentItemProps = {
  comment: Comment;
  author: ComponentProps<typeof UserBadge>;
};

/** Author, then the comment title and text indented to the name */
export function CommentItem({ comment, author }: CommentItemProps) {
  return (
    <article>
      <div className="flex items-start justify-between gap-12">
        <UserBadge {...author} />
      </div>
      <div className="ps-[calc(var(--size-avatar-medium)+var(--spacing-8))]">
        <h3 className="mt-8 max-w-prose text-lg font-bold text-pretty">
          {comment.title}
        </h3>
        <p className="mt-4 max-w-prose wrap-break-word whitespace-pre-line text-pretty">
          {comment.body}
        </p>
      </div>
    </article>
  );
}
