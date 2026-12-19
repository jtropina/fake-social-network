import type { Post } from "@/entities/post";
import type { User } from "@/entities/user";

export const postFeedStrings = {
  getPostCardLabel: (authorName: User["name"], title: Post["title"]) =>
    `Post by ${authorName}: ${title}`,
} as const;
