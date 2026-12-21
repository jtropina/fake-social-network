"use client";

import {
  type ComponentProps,
  type KeyboardEvent,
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

// Index of the post to focus, undefined for other keys
function getPostIndexByKey(key: string, index: number, lastIndex: number) {
  switch (key) {
    case "ArrowDown":
      return Math.min(index + 1, lastIndex);
    case "ArrowUp":
      return Math.max(index - 1, 0);
    case "Home":
      return 0;
    case "End":
      return lastIndex;
    default:
      return undefined;
  }
}

// Arrows move to the next or previous post title, Home and End to the first or last
function moveFocusBetweenPosts(event: KeyboardEvent<HTMLUListElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return;
  }
  const list = event.currentTarget;
  const { target } = event;
  const items = [...list.children];
  const index = items.findIndex(
    (item) => target instanceof Node && item.contains(target),
  );
  const nextIndex = getPostIndexByKey(event.key, index, items.length - 1);
  // At the first or last post the key keeps its default action: page scroll
  if (index === -1 || nextIndex === undefined || nextIndex === index) {
    return;
  }
  event.preventDefault();
  focusPostTitle(list, nextIndex);
}

type PostFeedProps = {
  posts: readonly Pick<ComponentProps<typeof PostCard>, "post" | "author">[];
  hasMore: boolean;
  isFetchingMore: boolean;
  hasLoadMoreError?: boolean;
  onLoadMore: () => void;
  emptyState: ReactNode;
  heading?: string;
};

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
}: PostFeedProps) {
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
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- handles keys bubbling from the links inside */}
          <ul
            ref={listRef}
            onKeyDown={moveFocusBetweenPosts}
            className="@container grid gap-list-item"
          >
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
