import type { PostsPageQuery } from "@/shared/api";

/** The query of the posts route handler (the page size is the server's). */
export type PostsRouteQuery = Omit<PostsPageQuery, "limit">;
