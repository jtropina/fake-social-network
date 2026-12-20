import type { Page, PageQuery } from "@/shared/lib/pagination";
import type { Result } from "@/shared/lib/result";

import type { ExternalApiErrorCode } from "../http/server-fetch";
import { fetchJsonPlaceholder } from "./client";
import { fetchPageFromJsonPlaceholder } from "./page";
import {
  type Post,
  postSchema,
  type PostWithAuthor,
  postWithAuthorSchema,
} from "./schemas";

const POSTS_PAGE_REVALIDATE_SECONDS = 600;
const POST_REVALIDATE_SECONDS = 3600;

/**
 * @prop excludeAuthorId - leaves this author's posts out
 */
export type PostsPageQuery = PageQuery & {
  excludeAuthorId?: number | undefined;
};

/**
 * `GET /posts`, one page, each post with its author
 * (`_expand=user`: one request instead of a second one for the users)
 */
export function fetchPostsPage({
  page,
  pageSize,
  excludeAuthorId,
}: PostsPageQuery): Promise<
  Result<Page<PostWithAuthor>, ExternalApiErrorCode>
> {
  return fetchPageFromJsonPlaceholder("/posts", postWithAuthorSchema, {
    page,
    pageSize,
    query: { userId_ne: excludeAuthorId, _expand: "user" },
    revalidate: POSTS_PAGE_REVALIDATE_SECONDS,
  });
}

/** `GET /posts/{id}`. */
export function fetchPost(
  id: number,
): Promise<Result<Post, ExternalApiErrorCode>> {
  return fetchJsonPlaceholder(`/posts/${id}`, postSchema, {
    revalidate: POST_REVALIDATE_SECONDS,
  });
}
