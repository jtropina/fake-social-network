import type { PostsPageQuery } from "@/shared/api";
import { createSearchParams } from "@/shared/lib/url";

const POSTS_ROUTE_PATH = "/api/posts";

/** The query of the posts route handler (the page size is the server's). */
export type PostsRouteQuery = Omit<PostsPageQuery, "limit">;

export function createPostsRoutePath({
  page,
  excludeAuthorId,
}: PostsRouteQuery): string {
  return `${POSTS_ROUTE_PATH}?${createSearchParams({ page, excludeAuthorId })}`;
}
