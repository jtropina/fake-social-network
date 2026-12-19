import type { Post } from "@/entities/post";
import { type User, UserBadge } from "@/entities/user";

/**
 * Author and title above the post tabs
 */
export function PostHeader({
  title,
  author,
}: {
  title: Post["title"];
  author: User;
}) {
  return (
    <header>
      <UserBadge
        type="user"
        userId={author.id}
        name={author.name}
        email={author.email}
        size="large"
      />
      <h1 className="my-heading text-heading-primary text-balance">{title}</h1>
    </header>
  );
}
