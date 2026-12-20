import type { ReactNode } from "react";
import { PageContainer } from "@/shared/ui/page-container";
import { MOCK_COMMENTS } from "../model/mock-comments";
import { MOCK_POST, MOCK_POST_AUTHOR } from "../model/mock-post";
import { PostHeader } from "./post-header";
import { PostTabsWithComments } from "./post-tabs-with-comments";

/**
 * Layout of both post URLs: it stays mounted when the tab changes
 * @param children - the route page (renders nothing)
 */
export function PostPage({ children }: { children: ReactNode }) {
  return (
    <PageContainer>
      <article className="rounded-card border border-border-light bg-background-secondary px-post-inline py-post-block">
        <PostHeader title={MOCK_POST.title} author={MOCK_POST_AUTHOR} />
        <PostTabsWithComments
          postId={MOCK_POST.id}
          postPanel={
            <p className="max-w-[62ch] whitespace-pre-line">{MOCK_POST.body}</p>
          }
          initialComments={MOCK_COMMENTS}
        />
      </article>
      {children}
    </PageContainer>
  );
}
