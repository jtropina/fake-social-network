"use client";

import { useCallback, useState } from "react";
import { POSTS_PAGE_SIZE } from "@/entities/post";
import { PageContainer } from "@/shared/ui/page-container";
import { PostFeed } from "@/widgets/post-feed";
import { MOCK_FEED_POSTS } from "../model/mock-feed-posts";
import { homePageStrings } from "./strings";

export function HomePage() {
  const [shownPostCount, setShownPostCount] = useState(POSTS_PAGE_SIZE);

  const showMorePosts = useCallback(() => {
    setShownPostCount((count) => count + POSTS_PAGE_SIZE);
  }, []);

  return (
    <PageContainer width="wide">
      <h1 className="mb-heading text-heading-primary text-balance">
        {homePageStrings.heading}
      </h1>
      <PostFeed
        posts={MOCK_FEED_POSTS.slice(0, shownPostCount)}
        hasMore={shownPostCount < MOCK_FEED_POSTS.length}
        isFetchingMore={false}
        onLoadMore={showMorePosts}
        emptyState={<p>{homePageStrings.emptyState}</p>}
      />
    </PageContainer>
  );
}
