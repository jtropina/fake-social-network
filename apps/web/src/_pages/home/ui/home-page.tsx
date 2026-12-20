import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getTranslations } from "next-intl/server";
import { POSTS_PAGE_SIZE, postQueries } from "@/entities/post";
import { currentUser } from "@/entities/user";
import { fetchPostsPage } from "@/shared/api/index.server";
import { getQueryClient } from "@/shared/lib/query-client";
import { PageContainer } from "@/shared/ui/page-container";
import { HomeFeed } from "./home-feed";

/**
 * Other users' posts: the first page comes with the HTML
 * - a failure shows the error page, not an empty feed
 */
export async function HomePage() {
  const t = await getTranslations("Home");
  const excludeAuthorId = currentUser.id;
  const queryClient = getQueryClient();

  await queryClient.fetchInfiniteQuery({
    ...postQueries.feed(excludeAuthorId),
    // The route handler's relative path works only in the browser
    queryFn: async ({ pageParam }) => {
      const page = await fetchPostsPage({
        page: pageParam,
        pageSize: POSTS_PAGE_SIZE,
        excludeAuthorId,
      });
      if (!page.ok) {
        throw new Error(`Posts page not loaded: ${page.error.code}`);
      }
      return page.value;
    },
    retry: false,
  });

  return (
    <PageContainer width="wide">
      <h1 className="mb-heading text-heading-primary text-balance">
        {t("heading")}
      </h1>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <HomeFeed excludeAuthorId={excludeAuthorId} />
      </HydrationBoundary>
    </PageContainer>
  );
}
