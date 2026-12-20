import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { fetchPost } from "@/shared/api/index.server";
import { PageContainer } from "@/shared/ui/page-container";
import { CommentList } from "@/widgets/comment-list";
import { MOCK_COMMENTS } from "../model/mock-comments";
import { parsePostId } from "../model/parse-post-id";
import { PostHeader } from "./post-header";
import { PostTabs } from "./post-tabs";

/**
 * Layout of both post URLs: it stays mounted when the tab changes
 * - A missing post or an invalid id shows the not found page.
 * - Another failure shows the error page.
 * @param children - the route page (renders nothing)
 * @param params - the route parameters with the post id
 */
export async function PostPage({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  const postId = parsePostId((await params).id);

  if (!postId.ok) notFound();

  const result = await fetchPost(postId.value);

  if (!result.ok) {
    if (result.error.code === "not_found") notFound();
    throw new Error(`Post not loaded: ${result.error.code}`);
  }

  const { post, author } = result.value;

  return (
    <PageContainer>
      <article className="rounded-card border border-border-light bg-background-secondary px-post-inline py-post-block">
        <PostHeader title={post.title} author={author} />
        <PostTabs
          postPanel={
            <p className="max-w-[62ch] whitespace-pre-line">{post.body}</p>
          }
          commentsPanel={<CommentList comments={MOCK_COMMENTS} />}
          commentCount={MOCK_COMMENTS.length}
        />
      </article>
      {children}
    </PageContainer>
  );
}
