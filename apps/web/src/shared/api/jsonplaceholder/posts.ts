import type { Result } from "@/shared/lib/result";

import type { ExternalApiError } from "../http/server-fetch";
import { fetchJsonPlaceholder } from "./client";
import { fetchJsonPlaceholderPage, type Page } from "./page";
import {
  type Post,
  postSchema,
  type PostWithAuthor,
  postWithAuthorSchema,
} from "./schemas";

const POSTS_PAGE_REVALIDATE_SECONDS = 600;
const POST_REVALIDATE_SECONDS = 3600;

/**
 * @prop page - page number, from 1
 * @prop limit - posts per page
 * @prop excludeAuthorId - leaves this author's posts out
 */
export type PostsPageQuery = {
  page: number;
  limit: number;
  excludeAuthorId?: number | undefined;
};

/**
 * `GET /posts`, one page, each post with its author
 * (`_expand=user`: one request instead of a second one for the users)
 */
export function fetchPostsPage({
  page,
  limit,
  excludeAuthorId,
}: PostsPageQuery): Promise<Result<Page<PostWithAuthor>, ExternalApiError>> {
  return fetchJsonPlaceholderPage("/posts", postWithAuthorSchema, {
    page,
    limit,
    query: { userId_ne: excludeAuthorId, _expand: "user" },
    revalidate: POSTS_PAGE_REVALIDATE_SECONDS,
  });
}

/** `GET /posts/{id}`. */
export function fetchPost(id: number): Promise<Result<Post, ExternalApiError>> {
  return fetchJsonPlaceholder(`/posts/${id}`, postSchema, {
    revalidate: POST_REVALIDATE_SECONDS,
  });
}
