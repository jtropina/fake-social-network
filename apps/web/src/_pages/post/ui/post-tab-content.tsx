import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getPost } from "../api/get-post";
import { parsePostId } from "../model/parse-post-id";

type PostTabContentProps = {
  params: Promise<{ postId: string }>;
};

/**
 * Content of the Post tab: the text of the post
 * - The layout doesn't render it, so the Comments tab's URL doesn't send it.
 */
export async function PostTabContent({ params }: PostTabContentProps) {
  const postId = parsePostId((await params).postId);

  if (!postId.ok) notFound();

  const response = await getPost(postId.value);

  if (!response.ok) {
    if (response.error.code === "not_found") notFound();

    // The retry button is in the header, in place of the author and title
    const t = await getTranslations("Post");
    return <p className="text-text-secondary">{t("postNotLoaded.title")}</p>;
  }

  return (
    <p className="max-w-[62ch] whitespace-pre-line">
      {response.value.post.body}
    </p>
  );
}
