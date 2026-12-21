import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { Comment } from "@/entities/comment";
import { fetchPost, fetchPostComments } from "@/shared/api/index.server";
import { PageContainer } from "@/shared/ui/page-container";
import { parsePostId } from "../model/parse-post-id";
import { PostHeader } from "./post-header";
import { PostTabsWithComments } from "./post-tabs-with-comments";

/** Makes every comment author a guest, until registered users are matched by email. */
function toGuestComments(comments: readonly Comment[]) {
  return comments.map((comment) => ({
    comment,
    author: { type: "guest", email: comment.email } as const,
  }));
}

type PostPageProps = {
  children: ReactNode;
  params: Promise<{ id: string }>;
};

/**
 * Layout of both post URLs: it stays mounted when the tab changes
 * - Loads the post and its comments at the same time.
 * - A missing post or an invalid id shows the not found page.
 * - Another failure of either request shows the error page.
 * @param children - the route page (renders nothing)
 * @param params - the route parameters with the post id
 */
export async function PostPage({ children, params }: PostPageProps) {
  const postId = parsePostId((await params).id);

  if (!postId.ok) notFound();

  const [result, commentsResult] = await Promise.all([
    fetchPost(postId.value),
    fetchPostComments(postId.value),
  ]);

  if (!result.ok) {
    if (result.error.code === "not_found") notFound();
    throw new Error(`Post not loaded: ${result.error.code}`);
  }

  if (!commentsResult.ok) {
    throw new Error(`Comments not loaded: ${commentsResult.error.code}`);
  }

  const { post, author } = result.value;
  const comments = toGuestComments(commentsResult.value);

  return (
    <PageContainer>
      <article className="rounded-card border border-border-light bg-background-secondary px-post-inline py-post-block">
        <PostHeader title={post.title} author={author} />
        <PostTabsWithComments
          postId={post.id}
          postPanel={
            <p className="max-w-[62ch] whitespace-pre-line">{post.body}</p>
          }
          initialComments={comments}
        />
      </article>
      {children}
    </PageContainer>
  );
}
