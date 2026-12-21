"use client";

import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useState,
} from "react";
import type { Comment } from "@/entities/comment";
import type { Post } from "@/entities/post";
import { currentUser } from "@/entities/user";
import { CommentForm, sendComment } from "@/features/add-comment";
import { CommentList } from "@/widgets/comment-list";
import { PostTabs } from "./post-tabs";

type CommentEntry = ComponentProps<typeof CommentList>["comments"][number];

const CURRENT_USER_AUTHOR = {
  type: "user",
  userId: currentUser.id,
  name: currentUser.name,
  email: currentUser.email,
} as const satisfies CommentEntry["author"];

type PostTabsWithCommentsProps = {
  postId: Post["id"];
  postPanel: ReactNode;
  initialComments: readonly CommentEntry[];
};

/**
 * Post tabs with the comment form and list: a posted comment goes to the end
 * of the list, gets focus and a highlight, and the Comments tab badge counts it
 * @param postId - post to comment on
 * @param postPanel - content of the Post tab
 * @param initialComments - comments when the page opens
 */
export function PostTabsWithComments({
  postId,
  postPanel,
  initialComments,
}: PostTabsWithCommentsProps) {
  const [comments, setComments] = useState(initialComments);
  const [postedCommentId, setPostedCommentId] = useState<Comment["id"]>();

  const addComment = useCallback<
    ComponentProps<typeof CommentForm>["onSubmit"]
  >(
    async (values) => {
      const result = await sendComment({
        ...values,
        postId,
        email: currentUser.email,
      });

      if (result.ok) {
        setComments((previousComments) => [
          ...previousComments,
          { comment: result.comment, author: CURRENT_USER_AUTHOR },
        ]);
        setPostedCommentId(result.comment.id);
      }

      return result.ok;
    },
    [postId],
  );

  return (
    <PostTabs
      postPanel={postPanel}
      commentsPanel={
        <>
          <CommentForm onSubmit={addComment} />
          <div className="mt-form">
            <CommentList
              comments={comments}
              {...(postedCommentId !== undefined && {
                postedCommentId,
              })}
            />
          </div>
        </>
      }
      commentCount={comments.length}
    />
  );
}
