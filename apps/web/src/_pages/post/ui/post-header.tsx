import type { Post } from "@/entities/post";
import { type PublicUser, UserBadge } from "@/entities/user";

type PostHeaderProps = {
  title: Post["title"];
  author: PublicUser;
};

/**
 * Author and title above the post tabs
 */
export function PostHeader({ title, author }: PostHeaderProps) {
  return (
    <header>
      <UserBadge
        type="user"
        userId={author.id}
        name={author.name}
        size="large"
      />
      <h1 className="my-heading text-heading-primary text-balance">{title}</h1>
    </header>
  );
}
