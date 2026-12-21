import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getPost } from "../api/get-post";
import { getPostTitle } from "../model/get-post-title";
import { parsePostId } from "../model/parse-post-id";

type PostMetadataProps = {
  params: Promise<{ postId: string }>;
};

/**
 * Loads the post and makes the tab title
 * - An invalid id gets the title of the not found page.
 * @param formatTitle - makes the tab title from the title of the post
 * @returns undefined when the request of the post failed
 */
async function loadPostTitle(
  { params }: PostMetadataProps,
  formatTitle: (postTitle: string) => string,
): Promise<string | undefined> {
  const t = await getTranslations("Error");
  const notFoundTitle = t("notFound.title");
  const postId = parsePostId((await params).postId);
  return postId.ok
    ? getPostTitle(await getPost(postId.value), { formatTitle, notFoundTitle })
    : notFoundTitle;
}

/** Tab title of the Post tab: the title of the post */
export async function generatePostMetadata(
  props: PostMetadataProps,
): Promise<Metadata> {
  const title = await loadPostTitle(props, (postTitle) => postTitle);
  // A failed request leaves the site name of the root layout
  return title === undefined ? {} : { title };
}

/** Tab title of the Comments tab: "Comments" and the title of the post */
export async function generateCommentsMetadata(
  props: PostMetadataProps,
): Promise<Metadata> {
  const t = await getTranslations("Post");
  const commentsTitle = t("commentsTab");
  const title = await loadPostTitle(
    props,
    (postTitle) => `${commentsTitle}: ${postTitle}`,
  );
  return { title: title ?? commentsTitle };
}
