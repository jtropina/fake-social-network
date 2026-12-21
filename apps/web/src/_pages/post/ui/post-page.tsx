import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { fetchPost, fetchPostComments } from "@/shared/api/index.server";
import { PageContainer } from "@/shared/ui/page-container";
import { parsePostId } from "../model/parse-post-id";
import { CommentCountBadge } from "./comment-count-badge";
import { CommentListServer } from "./comment-list-server";
import { JustPostedCommentsProvider } from "./just-posted-comments-provider";
import { PostHeader } from "./post-header";
import { PostTabsWithComments } from "./post-tabs-with-comments";

/** One empty comment of the same layout as CommentItem: their number is unknown */
function CommentListSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-8 py-list-item-divided *:bg-background-hover motion-safe:animate-pulse"
    >
      <span className="size-avatar-medium rounded-full" />
      <span className="ms-48 h-24 w-1/3 rounded-control" />
      <span className="ms-48 h-48 w-2/3 rounded-control" />
    </div>
  );
}

type PostPageProps = {
  children: ReactNode;
  params: Promise<{ id: string }>;
};

/**
 * Layout of both post URLs: it stays mounted when the tab changes
 * - Requests the post and its comments at the same time, waits only for the post.
 * - A missing post or an invalid id shows the not found page.
 * - Another failure of the post request shows the error page.
 * @param children - the route page (renders nothing)
 * @param params - the route parameters with the post id
 */
export async function PostPage({ children, params }: PostPageProps) {
  const postId = parsePostId((await params).id);

  if (!postId.ok) notFound();

  const commentsPromise = fetchPostComments(postId.value);
  const loadedCountPromise = commentsPromise.then((comments) =>
    comments.ok ? comments.value.length : undefined,
  );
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
        <JustPostedCommentsProvider postId={post.id}>
          <PostTabsWithComments
            postPanel={
              <p className="max-w-[62ch] whitespace-pre-line">{post.body}</p>
            }
            commentList={
              // Not in the Tab order: RetryButton focuses it from code when it disappears
              <div
                tabIndex={-1}
                className="rounded-card outline-accent focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                <Suspense fallback={<CommentListSkeleton />}>
                  <CommentListServer commentsPromise={commentsPromise} />
                </Suspense>
              </div>
            }
            commentCountBadge={
              <Suspense>
                <CommentCountBadge loadedCountPromise={loadedCountPromise} />
              </Suspense>
            }
          />
        </JustPostedCommentsProvider>
      </article>
      {children}
    </PageContainer>
  );
}
