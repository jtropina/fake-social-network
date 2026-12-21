import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Post } from "@/entities/post";
import { UserBadge } from "@/entities/user";
import { ErrorFallback } from "@/shared/ui/error-fallback";
import { getPost } from "../api/get-post";

type PostHeaderProps = {
  postId: Post["id"];
};

/**
 * Author and title above the post tabs
 * - A missing post shows the not found page.
 * - Another failure shows a placeholder with a retry.
 */
export async function PostHeader({ postId }: PostHeaderProps) {
  const response = await getPost(postId);

  if (!response.ok) {
    if (response.error.code === "not_found") notFound();

    const t = await getTranslations();
    return (
      <div className="mb-heading">
        <ErrorFallback
          title={t("Post.postNotLoaded.title")}
          text={t("Post.postNotLoaded.text")}
          retryLabel={t("Error.retry")}
        />
      </div>
    );
  }

  const { post, author } = response.value;

  return (
    <header>
      {/* flex: as high as the badge, without the space of a text line */}
      <div className="flex">
        <UserBadge
          type="user"
          userId={author.id}
          name={author.name}
          size="large"
        />
      </div>
      <h1 className="my-heading text-heading-primary text-balance">
        {post.title}
      </h1>
    </header>
  );
}
