import { PageContainer } from "@/shared/ui/page-container";
import { CommentList } from "@/widgets/comment-list";
import { MOCK_COMMENTS } from "../model/mock-comments";
import { MOCK_POST, MOCK_POST_AUTHOR } from "../model/mock-post";
import { PostHeader } from "./post-header";
import { type PostTabId, PostTabs } from "./post-tabs";

/**
 * @param defaultTab - tab selected on open (each post URL opens its own tab)
 */
export function PostPage({ defaultTab }: { defaultTab: PostTabId }) {
  return (
    <PageContainer>
      <article className="rounded-card border border-border-light bg-background-secondary px-post-inline py-post-block">
        <PostHeader title={MOCK_POST.title} author={MOCK_POST_AUTHOR} />
        <PostTabs
          defaultSelectedKey={defaultTab}
          postPanel={
            <p className="max-w-[62ch] whitespace-pre-line">{MOCK_POST.body}</p>
          }
          commentsPanel={<CommentList comments={MOCK_COMMENTS} />}
          commentCount={MOCK_COMMENTS.length}
        />
      </article>
    </PageContainer>
  );
}
