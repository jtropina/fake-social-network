import type { ComponentProps } from "react";
import type { PostFeed } from "@/widgets/post-feed";

const MOCK_FEED_POST_COUNT = 20;

const MOCK_FEED_POST = {
  post: {
    id: 11,
    authorId: 2,
    title: "et ea vero quia laudantium autem",
    body: "delectus reiciendis molestiae occaecati non minima eveniet qui voluptatibus\naccusamus in eum beatae sit\nvel qui neque voluptates ut commodi qui incidunt\nut animi commodi",
  },
  author: {
    id: 2,
    name: "Ervin Howell",
    email: "Shanna@melissa.tv",
  },
} as const satisfies ComponentProps<typeof PostFeed>["posts"][number];

// Same post every time, ids differ (list keys and links)
export const MOCK_FEED_POSTS = Array.from(
  { length: MOCK_FEED_POST_COUNT },
  (_, index) => ({
    ...MOCK_FEED_POST,
    post: { ...MOCK_FEED_POST.post, id: index + 1 },
  }),
) satisfies ComponentProps<typeof PostFeed>["posts"];
