"use client";

import { useRouter } from "next/navigation";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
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

/** The API's comments have ids 1-500 */
const FIRST_JUST_POSTED_COMMENT_ID = 501;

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
 * - Each gets its own id here: the API gives every new comment the same one.
 * @param postId - post to comment on
 */
export function JustPostedCommentsProvider({
  postId,
  children,
}: JustPostedCommentsProviderProps) {
  const [justPostedComments, setJustPostedComments] = useState<
    readonly CommentEntry[]
  >([]);

  const router = useRouter();
  const nextCommentIdRef = useRef(FIRST_JUST_POSTED_COMMENT_ID);

  const postComment = useCallback<JustPostedComments["postComment"]>(
    async (values) => {
      try {
        const result = await sendComment({ ...values, postId });

        if (!result.ok) {
          const { code, fieldErrors } = result.error;
          // The form checks its values, so only a guest's email can be missing:
          // the visitor logged out in another tab
          if (code === "invalid_input" && fieldErrors === undefined) {
            router.refresh();
          }
          return fieldErrors?.email[0] ?? false;
        }

        const { isGuest } = result.value;
        const comment = {
          ...result.value.comment,
          id: nextCommentIdRef.current++,
        };
        const author = isGuest
          ? ({ type: "guest", email: comment.email } as const)
          : CURRENT_USER_AUTHOR;
        setJustPostedComments((previousComments) => [
          ...previousComments,
          { comment, author },
        ]);

        return true;
      } catch {
        // No answer from the server (a lost connection): the form shows its error
        return false;
      }
    },
    [postId, router],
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
