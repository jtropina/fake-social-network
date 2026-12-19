"use client";

import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
} from "react";
import { LoadMoreButton } from "./load-more-button";
import { PostCard } from "./post-card";

const POST_TITLE_LINK_SELECTOR = ":is(h2, h3) > a";

function focusPostTitle(list: HTMLUListElement | null, index: number) {
  list?.children[index]
    ?.querySelector<HTMLElement>(POST_TITLE_LINK_SELECTOR)
    ?.focus();
}

/**
 * Posts loaded so far and a "Show More" button; the caller loads the pages
 * @param hasMore - there is a next page, shows the button
 * @param isFetchingMore - the next page is loading, the button is pending
 * @param hasLoadMoreError - the last next page request failed
 * @param emptyState - shown instead of the list when there are no posts
 * @param heading - feed heading; card titles become `h3` under it
 */
export function PostFeed({
  posts,
  hasMore,
  isFetchingMore,
  hasLoadMoreError = false,
  onLoadMore,
  emptyState,
  heading,
}: {
  posts: readonly Pick<ComponentProps<typeof PostCard>, "post" | "author">[];
  hasMore: boolean;
  isFetchingMore: boolean;
  hasLoadMoreError?: boolean;
  onLoadMore: () => void;
  emptyState: ReactNode;
  heading?: string;
}) {
  const headingId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  // Post count when "Show More" was pressed: the first new post title gets focus
  const focusIndexRef = useRef<number | null>(null);

  const loadMore = useCallback(() => {
    focusIndexRef.current = posts.length;
    onLoadMore();
  }, [posts.length, onLoadMore]);

  // Focus the first new post title: the button may disappear and lose focus
  useEffect(() => {
    const focusIndex = focusIndexRef.current;
    if (focusIndex === null || posts.length <= focusIndex) {
      return;
    }
    focusIndexRef.current = null;
    focusPostTitle(listRef.current, focusIndex);
  }, [posts.length]);

  return (
    <section aria-labelledby={heading ? headingId : undefined}>
      {heading && (
        <h2 id={headingId} className="mb-heading text-heading-secondary">
          {heading}
        </h2>
      )}
      {posts.length === 0 ? (
        emptyState
      ) : (
        <>
          <ul ref={listRef} className="@container grid gap-list-item">
            {posts.map(({ post, author }) => (
              <li key={post.id}>
                <PostCard
                  post={post}
                  author={author}
                  mode="snippet"
                  headingLevel={heading ? 3 : 2}
                />
              </li>
            ))}
          </ul>
          {hasMore && (
            <LoadMoreButton
              isPending={isFetchingMore}
              hasError={hasLoadMoreError}
              onLoadMore={loadMore}
            />
          )}
        </>
      )}
    </section>
  );
}
