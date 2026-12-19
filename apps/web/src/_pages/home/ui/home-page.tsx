"use client";

import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import { PageContainer } from "@/shared/ui/page-container";
import { PostFeed } from "@/widgets/post-feed";
import { FEED_PAGE_SIZE } from "../config/feed";
import { MOCK_FEED_POSTS } from "../model/mock-feed-posts";

export function HomePage() {
  const t = useTranslations("Home");
  const [shownPostCount, setShownPostCount] = useState(FEED_PAGE_SIZE);

  const showMorePosts = useCallback(() => {
    setShownPostCount((count) => count + FEED_PAGE_SIZE);
  }, []);

  return (
    <PageContainer width="wide">
      <h1 className="mb-heading text-heading-primary text-balance">
        {t("heading")}
      </h1>
      <PostFeed
        posts={MOCK_FEED_POSTS.slice(0, shownPostCount)}
        hasMore={shownPostCount < MOCK_FEED_POSTS.length}
        isFetchingMore={false}
        onLoadMore={showMorePosts}
        emptyState={<p>{t("emptyState")}</p>}
      />
    </PageContainer>
  );
}
