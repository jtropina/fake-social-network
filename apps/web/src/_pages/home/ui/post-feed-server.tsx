import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getTranslations } from "next-intl/server";
import { POSTS_PAGE_SIZE, postQueries } from "@/entities/post";
import { fetchPostsPage } from "@/shared/api/index.server";
import { getQueryClient } from "@/shared/lib/query-client";
import { ErrorFallback } from "@/shared/ui/error-fallback";
import { HomeFeed } from "./home-feed";

type PostFeedServerProps = {
  excludeAuthorId: number;
};

/**
 * Loads the first page of the feed and puts it into the query cache
 * - A failed request shows a placeholder with a retry, not an empty feed.
 */
export async function PostFeedServer({ excludeAuthorId }: PostFeedServerProps) {
  const { queryKey, initialPageParam } = postQueries.getPosts(excludeAuthorId);
  const firstPage = await fetchPostsPage({
    page: initialPageParam,
    pageSize: POSTS_PAGE_SIZE,
    excludeAuthorId,
  });

  if (!firstPage.ok) {
    const t = await getTranslations();
    return (
      <ErrorFallback
        title={t("Home.postsNotLoaded.title")}
        text={t("Home.postsNotLoaded.text")}
        retryLabel={t("Error.retry")}
      />
    );
  }

  const queryClient = getQueryClient();
  queryClient.setQueryData(queryKey, {
    pages: [firstPage.value],
    pageParams: [initialPageParam],
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeFeed excludeAuthorId={excludeAuthorId} />
    </HydrationBoundary>
  );
}
