import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { currentUser } from "@/entities/user";
import { hasSession } from "@/entities/user/index.server";
import { fetchPostComments } from "@/shared/api/index.server";
import { PageContainer } from "@/shared/ui/page-container";
import { getPost } from "../api/get-post";
import { parsePostId } from "../model/parse-post-id";
import { getPostPageState } from "../model/post-page-state";
import { CommentCountBadge } from "./comment-count-badge";
import { CommentListServer } from "./comment-list-server";
import { JustPostedCommentsProvider } from "./just-posted-comments-provider";
import { PostHeader } from "./post-header";
import { PostTabsWithComments } from "./post-tabs-with-comments";

/** As high as the author and one line of the title */
function PostHeaderSkeleton() {
  return (
    <div aria-hidden="true" className="motion-safe:animate-pulse">
      <div className="flex items-center gap-12">
        <span className="size-avatar-large rounded-full bg-background-hover" />
        <span className="h-24 w-1/4 rounded-control bg-background-hover" />
      </div>
      <div className="my-heading w-2/3 rounded-control bg-background-hover text-heading-primary">
        &nbsp;
      </div>
    </div>
  );
}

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
  params: Promise<{ postId: string }>;
};

/**
 * Layout of both post URLs: it stays mounted when the tab changes
 * - Requests the post and its comments at the same time and waits for neither:
 *   each section shows its own loading and error.
 * - A missing post or an invalid id shows the not found page.
 * @param children - content of the Post tab, nothing on the comments URL
 * @param params - the route parameters with the post id
 */
export async function PostPage({ children, params }: PostPageProps) {
  const postId = parsePostId((await params).postId);

  if (!postId.ok) notFound();

  const statePromise = Promise.all([
    getPost(postId.value),
    fetchPostComments(postId.value),
  ]).then(([postResult, commentsResult]) =>
    getPostPageState(postResult, commentsResult),
  );
  // Only a flag: a promise with the post would send its text to the browser
  const isPostLoadedPromise = getPost(postId.value).then(({ ok }) => ok);
  // Only reads the request's cookie: the sections don't wait for it
  const isGuest = !(await hasSession());
  const loadedCountPromise = statePromise.then((state) =>
    state.type === "ready" ? state.comments?.length : undefined,
  );

  return (
    <PageContainer>
      <article className="rounded-card border border-border-light bg-background-secondary px-post-inline py-post-block">
        {/* Not in the Tab order: RetryButton focuses it from code when it disappears */}
        <div
          tabIndex={-1}
          className="rounded-card outline-accent focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <Suspense fallback={<PostHeaderSkeleton />}>
            <PostHeader postId={postId.value} />
          </Suspense>
        </div>
        <JustPostedCommentsProvider postId={postId.value}>
          <PostTabsWithComments
            postPanel={children}
            isPostLoadedPromise={isPostLoadedPromise}
            isGuest={isGuest}
            commentList={
              // Focused from code, like the header above
              <div
                tabIndex={-1}
                className="rounded-card outline-accent focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                <Suspense fallback={<CommentListSkeleton />}>
                  <CommentListServer statePromise={statePromise} />
                </Suspense>
              </div>
            }
            commentCountBadge={
              <Suspense>
                <CommentCountBadge
                  postId={postId.value}
                  userId={isGuest ? undefined : currentUser.id}
                  loadedCountPromise={loadedCountPromise}
                />
              </Suspense>
            }
          />
        </JustPostedCommentsProvider>
      </article>
    </PageContainer>
  );
}
