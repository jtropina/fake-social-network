"use client";

import type { ComponentProps, ReactNode } from "react";
import { CommentForm } from "@/features/add-comment";
import { useJustPostedComments } from "./just-posted-comments-provider";
import { PostTabs } from "./post-tabs";

type PostTabsWithCommentsProps = Pick<
  ComponentProps<typeof PostTabs>,
  "postPanel" | "commentCountBadge"
> &
  Pick<ComponentProps<typeof CommentForm>, "isPostLoadedPromise"> & {
    commentList: ReactNode;
  };

/**
 * Post tabs with the comment form above the list
 * @param commentList - content of the Comments tab under the form
 * @param isPostLoadedPromise - the form sends comments only to a loaded post
 */
export function PostTabsWithComments({
  commentList,
  isPostLoadedPromise,
  ...props
}: PostTabsWithCommentsProps) {
  const { postComment } = useJustPostedComments();

  return (
    <PostTabs
      {...props}
      commentsPanel={
        <>
          <CommentForm
            onSubmit={postComment}
            isPostLoadedPromise={isPostLoadedPromise}
          />
          <div className="mt-form">{commentList}</div>
        </>
      }
    />
  );
}
