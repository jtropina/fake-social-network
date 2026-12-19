import type { Post } from "@/entities/post";
import type { User } from "@/entities/user";

export const postFeedStrings = {
  loadMore: "Show More",
  loadMoreError: "Couldn't load more posts. Try again.",
  getPostCardLabel: (authorName: User["name"], title: Post["title"]) =>
    `Post by ${authorName}: ${title}`,
} as const;
