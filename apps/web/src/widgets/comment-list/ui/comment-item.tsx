"use client";

import { CircleAlert, X } from "lucide-react";
import type { ComponentProps } from "react";
import type { Comment } from "@/entities/comment";
import { UserBadge } from "@/entities/user";
import { Button } from "@/shared/ui/button";
import { ErrorMessage } from "@/shared/ui/error-message";
import { commentListStrings } from "./strings";

/**
 * Author, then the comment title and text indented to the name
 * @param comment - `comment.name` is the comment title, not the author's name
 * @param onDelete - shows the cross button when given
 * @param isDeleting - the delete request is in progress, the button is pending
 * @param hasDeleteError - the last delete request failed
 */
export function CommentItem({
  comment,
  author,
  onDelete,
  isDeleting = false,
  hasDeleteError = false,
}: {
  comment: Comment;
  author: ComponentProps<typeof UserBadge>;
  onDelete?: (() => void) | undefined;
  isDeleting?: boolean;
  hasDeleteError?: boolean;
}) {
  return (
    <article>
      <div className="flex items-start justify-between gap-12">
        <UserBadge {...author} />
        {onDelete && (
          <Button
            icon={<X />}
            aria-label={commentListStrings.deleteLabel}
            isPending={isDeleting}
            onPress={onDelete}
            className="-me-12 -mt-4"
          />
        )}
      </div>
      <div className="ps-[calc(var(--size-avatar-medium)+var(--spacing-8))]">
        <h3 className="mt-8 max-w-prose text-lg font-bold text-pretty">
          {comment.name}
        </h3>
        <p className="mt-4 max-w-prose wrap-break-word text-pretty">
          {comment.body}
        </p>
        {hasDeleteError && (
          <ErrorMessage icon={<CircleAlert />} className="mt-8">
            {commentListStrings.deleteError}
          </ErrorMessage>
        )}
      </div>
    </article>
  );
}
