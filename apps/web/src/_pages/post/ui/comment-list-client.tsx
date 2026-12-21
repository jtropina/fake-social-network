"use client";

import { useMemo, useState } from "react";
import { CommentList } from "@/widgets/comment-list";
import {
  type CommentEntry,
  useJustPostedComments,
} from "./just-posted-comments-provider";

type CommentListClientProps = {
  loadedComments: readonly CommentEntry[] | undefined;
};

/**
 * One list: the loaded comments, then the just posted ones
 * @param loadedComments - undefined when they failed to load: then nothing
 * says that the post has no comments
 */
export function CommentListClient({ loadedComments }: CommentListClientProps) {
  const { justPostedComments } = useJustPostedComments();
  const postedCommentId = justPostedComments.at(-1)?.comment.id;
  // A comment posted before this list appeared must not take the focus
  const [initialPostedCommentId] = useState(postedCommentId);
  const comments = useMemo(
    () => [...(loadedComments ?? []), ...justPostedComments],
    [loadedComments, justPostedComments],
  );

  if (loadedComments === undefined && comments.length === 0) {
    return null;
  }

  return (
    <CommentList
      comments={comments}
      {...(postedCommentId !== undefined &&
        postedCommentId !== initialPostedCommentId && { postedCommentId })}
    />
  );
}
