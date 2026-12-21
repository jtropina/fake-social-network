"use client";

import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { postQueries } from "@/entities/post";
import { PostFeed } from "@/widgets/post-feed";

type HomeFeedProps = { excludeAuthorId: number };

/**
 * Posts from the query cache: the server puts the first page there,
 * "Show More" loads the next ones through the route handler
 * @param excludeAuthorId - the same as on the server (the same query key)
 */
export function HomeFeed({ excludeAuthorId }: HomeFeedProps) {
  const t = useTranslations("Home");
  const {
    data,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useSuspenseInfiniteQuery(postQueries.getPosts(excludeAuthorId));

  const loadMorePosts = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  return (
    <PostFeed
      posts={data.pages.flatMap((page) => page.items)}
      hasMore={hasNextPage}
      isFetchingMore={isFetchingNextPage}
      hasLoadMoreError={isFetchNextPageError}
      onLoadMore={loadMorePosts}
      emptyState={<p>{t("emptyState")}</p>}
    />
  );
}
