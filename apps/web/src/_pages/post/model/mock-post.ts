import type { Post } from "@/entities/post";
import type { User } from "@/entities/user";

// Every post page shows this post until the API is wired
export const MOCK_POST = {
  id: 11,
  authorId: 2,
  title: "et ea vero quia laudantium autem",
  body: "delectus reiciendis molestiae occaecati non minima eveniet qui voluptatibus\naccusamus in eum beatae sit\nvel qui neque voluptates ut commodi qui incidunt\nut animi commodi",
} as const satisfies Post;

export const MOCK_POST_AUTHOR = {
  id: 2,
  name: "Ervin Howell",
  email: "Shanna@melissa.tv",
} as const satisfies User;
