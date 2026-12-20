import type { ReactNode } from "react";
import { CommentForm } from "@/features/add-comment";
import { PageContainer } from "@/shared/ui/page-container";
import { CommentList } from "@/widgets/comment-list";
import { MOCK_COMMENTS } from "../model/mock-comments";
import { MOCK_POST, MOCK_POST_AUTHOR } from "../model/mock-post";
import { PostHeader } from "./post-header";
import { PostTabs } from "./post-tabs";

/**
 * Layout of both post URLs: it stays mounted when the tab changes
 * @param children - the route page (renders nothing)
 */
export function PostPage({ children }: { children: ReactNode }) {
  return (
    <PageContainer>
      <article className="rounded-card border border-border-light bg-background-secondary px-post-inline py-post-block">
        <PostHeader title={MOCK_POST.title} author={MOCK_POST_AUTHOR} />
        <PostTabs
          postPanel={
            <p className="max-w-[62ch] whitespace-pre-line">{MOCK_POST.body}</p>
          }
          commentsPanel={
            <>
              <CommentForm />
              <div className="mt-form">
                <CommentList comments={MOCK_COMMENTS} />
              </div>
            </>
          }
          commentCount={MOCK_COMMENTS.length}
        />
      </article>
      {children}
    </PageContainer>
  );
}
