"use client";

import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { Post } from "@/entities/post";
import { currentUser } from "@/entities/user";
import { type CommentForm, sendComment } from "@/features/add-comment";
import type { CommentList } from "@/widgets/comment-list";

export type CommentEntry = ComponentProps<
  typeof CommentList
>["comments"][number];

type JustPostedComments = {
  justPostedComments: readonly CommentEntry[];
  postComment: ComponentProps<typeof CommentForm>["onSubmit"];
};

const CURRENT_USER_AUTHOR = {
  type: "user",
  userId: currentUser.id,
  name: currentUser.name,
  email: currentUser.email,
} as const satisfies CommentEntry["author"];

const JustPostedCommentsContext = createContext<JustPostedComments | null>(
  null,
);

type JustPostedCommentsProviderProps = {
  postId: Post["id"];
  children: ReactNode;
};

/**
 * Sends comments and keeps those posted since the page was opened, oldest first
 * - They live apart from the loaded ones: a failed or repeated request
 *   doesn't lose them.
 * @param postId - post to comment on
 */
export function JustPostedCommentsProvider({
  postId,
  children,
}: JustPostedCommentsProviderProps) {
  const [justPostedComments, setJustPostedComments] = useState<
    readonly CommentEntry[]
  >([]);

  const postComment = useCallback<JustPostedComments["postComment"]>(
    async (values) => {
      const result = await sendComment({
        ...values,
        postId,
        email: currentUser.email,
      });

      if (result.ok) {
        setJustPostedComments((previousComments) => [
          ...previousComments,
          { comment: result.comment, author: CURRENT_USER_AUTHOR },
        ]);
      }

      return result.ok;
    },
    [postId],
  );

  const value = useMemo(
    () => ({ justPostedComments, postComment }),
    [justPostedComments, postComment],
  );

  return (
    <JustPostedCommentsContext value={value}>
      {children}
    </JustPostedCommentsContext>
  );
}

export function useJustPostedComments(): JustPostedComments {
  const value = useContext(JustPostedCommentsContext);
  if (value === null) {
    throw new Error("JustPostedCommentsProvider is missing");
  }
  return value;
}
