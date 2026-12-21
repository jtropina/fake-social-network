import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { POSTS_PAGE_SIZE } from "@/entities/post";
import { currentUser } from "@/entities/user";
import { formatPageTitle } from "@/shared/config";
import { PageContainer } from "@/shared/ui/page-container";
import { PostFeedServer } from "./post-feed-server";

/** Empty cards of the same layout as PostCard, while the feed is loading */
function PostFeedSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="@container grid gap-list-item *:rounded-card *:border *:border-border-light *:bg-background-secondary *:px-card-inline *:py-card-block motion-safe:animate-pulse"
    >
      {Array.from({ length: POSTS_PAGE_SIZE }, (_, index) => (
        <div
          key={index}
          className="grid grid-cols-[12.5rem_minmax(0,1fr)] items-start gap-24 @max-xl:grid-cols-1 @max-xl:gap-12"
        >
          <span className="size-avatar-medium rounded-full bg-background-hover" />
          <span className="grid gap-8">
            <span className="h-24 w-1/2 rounded-control bg-background-hover" />
            <span className="h-24 w-3/4 rounded-control bg-background-hover" />
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Tab title of the home page: its heading
 * - Absolute: the template of the root layout doesn't apply to a page of the
 *   same segment.
 */
export async function generateHomeMetadata(): Promise<Metadata> {
  const t = await getTranslations("Home");
  return { title: { absolute: formatPageTitle(t("heading")) } };
}

/** Other users' posts: the heading comes first, the feed when it is loaded */
export async function HomePage() {
  const t = await getTranslations("Home");

  return (
    <PageContainer width="wide">
      <h1 className="mb-heading text-heading-primary text-balance">
        {t("heading")}
      </h1>
      {/* Not in the Tab order: RetryButton focuses it from code when it disappears */}
      <section
        aria-label={t("heading")}
        tabIndex={-1}
        className="rounded-card outline-accent focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <Suspense fallback={<PostFeedSkeleton />}>
          <PostFeedServer excludeAuthorId={currentUser.id} />
        </Suspense>
      </section>
    </PageContainer>
  );
}
