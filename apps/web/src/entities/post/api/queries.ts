import { infiniteQueryOptions } from "@tanstack/react-query";

import { fetchInBrowser, type PostWithAuthor } from "@/shared/api";
import { getNextPage, type Page } from "@/shared/lib/pagination";

import { POSTS_PAGE_SIZE } from "../config/constants";
import { createPostsRoutePath } from "./posts-route";

const POSTS_KEY = ["posts"] as const;
const POSTS_FEED_STALE_TIME_MS = 5 * 60 * 1000;
const POSTS_FEED_GC_TIME_MS = 10 * 60 * 1000;

/**
 * Query keys and options of posts, the same on the server and in the browser
 * (the server puts the first page into the cache under the same key)
 */
export const postQueries = {
  getPosts: (excludeAuthorId?: number) =>
    infiniteQueryOptions({
      queryKey: [...POSTS_KEY, "feed", { excludeAuthorId }] as const,
      queryFn: ({ pageParam, signal }) =>
        fetchInBrowser<Page<PostWithAuthor>>(
          createPostsRoutePath({ page: pageParam, excludeAuthorId }),
          signal,
        ),
      initialPageParam: 1,
      getNextPageParam: (lastPage, _allPages, lastPageParam) =>
        getNextPage(
          { page: lastPageParam, pageSize: POSTS_PAGE_SIZE },
          lastPage.total,
        ),
      staleTime: POSTS_FEED_STALE_TIME_MS,
      gcTime: POSTS_FEED_GC_TIME_MS,
    }),
};
