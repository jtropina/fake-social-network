"use client";

import type { ComponentProps, ReactNode } from "react";
import { CommentForm } from "@/features/add-comment";
import { useJustPostedComments } from "./just-posted-comments-provider";
import { PostTabs } from "./post-tabs";

type PostTabsWithCommentsProps = Pick<
  ComponentProps<typeof PostTabs>,
  "postPanel" | "commentCountBadge"
> & {
  commentList: ReactNode;
};

/**
 * Post tabs with the comment form above the list
 * @param commentList - content of the Comments tab under the form
 */
export function PostTabsWithComments({
  commentList,
  ...props
}: PostTabsWithCommentsProps) {
  const { postComment } = useJustPostedComments();

  return (
    <PostTabs
      {...props}
      commentsPanel={
        <>
          <CommentForm onSubmit={postComment} />
          <div className="mt-form">{commentList}</div>
        </>
      }
    />
  );
}
