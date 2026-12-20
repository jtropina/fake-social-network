import type { PostsPageQuery } from "@/shared/api";
import { createUrl } from "@/shared/lib/url";

const POSTS_ROUTE_PATH = "/api/posts";

/** The query of the posts route handler (the page size is the server's). */
export type PostsRouteQuery = Omit<PostsPageQuery, "pageSize">;

export function createPostsRoutePath({
  page,
  excludeAuthorId,
}: PostsRouteQuery): string {
  return createUrl(POSTS_ROUTE_PATH, "", { page, excludeAuthorId });
}
