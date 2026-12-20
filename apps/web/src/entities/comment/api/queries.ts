import { queryOptions, skipToken } from "@tanstack/react-query";

import type { PostComment } from "@/shared/api";

const COMMENTS_KEY = ["comments"] as const;

/**
 * Query keys and options of comments, the same on the server and in the browser
 *
 * @prop byPost - a post's comments, changed only in the browser
 *   (the API doesn't store changes)
 *   - the server passes the list as initialData
 *   - the browser never fetches it again and keeps it until reload
 */
export const commentQueries = {
  byPost: (postId: number) =>
    queryOptions<PostComment[]>({
      queryKey: [...COMMENTS_KEY, { postId }] as const,
      queryFn: skipToken,
      staleTime: Infinity,
      gcTime: Infinity,
    }),
};
