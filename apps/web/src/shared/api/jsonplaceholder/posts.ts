import type { Page, PageQuery } from "@/shared/lib/pagination";
import type { Result } from "@/shared/lib/result";

import type { ExternalApiErrorCode } from "../http/server-fetch";
import { fetchJsonPlaceholder } from "./client";
import { fetchJsonPlaceholderPage } from "./page";
import { type Post, postSchema } from "./schemas";

const POSTS_PAGE_REVALIDATE_SECONDS = 600;
const POST_REVALIDATE_SECONDS = 3600;

/**
 * @prop excludeAuthorId - leaves this author's posts out
 */
export type PostsPageQuery = PageQuery & {
  excludeAuthorId?: number | undefined;
};

/** `GET /posts`, one page. */
export function fetchPostsPage({
  page,
  pageSize,
  excludeAuthorId,
}: PostsPageQuery): Promise<Result<Page<Post>, ExternalApiErrorCode>> {
  return fetchJsonPlaceholderPage("/posts", postSchema, {
    page,
    pageSize,
    query: { userId_ne: excludeAuthorId },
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
