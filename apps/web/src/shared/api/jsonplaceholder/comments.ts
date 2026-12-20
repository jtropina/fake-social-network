import { z } from "zod";

import type { Result } from "@/shared/lib/result";

import type { ExternalApiErrorCode } from "../http/server-fetch";
import { fetchJsonPlaceholder } from "./client";
import {
  commentSchema,
  type CreatedPostComment,
  createdCommentSchema,
  type PostComment,
} from "./schemas";

const POST_COMMENTS_REVALIDATE_SECONDS = 300;

type PostCommentInput = Omit<PostComment, "postId" | "id">;

/**
 * `GET /posts/{id}/comments`
 * (an empty list for a missing post, so check the post itself)
 */
export function fetchPostComments(
  postId: number,
): Promise<Result<PostComment[], ExternalApiErrorCode>> {
  return fetchJsonPlaceholder(
    `/posts/${postId}/comments`,
    z.array(commentSchema),
    { revalidate: POST_COMMENTS_REVALIDATE_SECONDS },
  );
}

/**
 * `POST /posts/{id}/comments`
 * (the API doesn't store the comment)
 */
export function addPostComment(
  postId: number,
  { title, body, email }: PostCommentInput,
): Promise<Result<CreatedPostComment, ExternalApiErrorCode>> {
  return fetchJsonPlaceholder(
    `/posts/${postId}/comments`,
    createdCommentSchema,
    { method: "POST", body: { name: title, body, email } },
  );
}
