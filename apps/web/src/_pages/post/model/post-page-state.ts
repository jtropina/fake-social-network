import type { Comment } from "@/entities/comment";
import type { PostWithAuthor } from "@/shared/api";
import type { fetchPost, fetchPostComments } from "@/shared/api/index.server";

export type PostPageState =
  | { type: "post_not_exist" } // GET /posts/{id} returned 404 (its comments come as [])
  | { type: "data_source_unavailable" } // no post (timeout, network failure, 5xx) and no comments to show
  | {
      type: "ready";
      // undefined: this request failed
      post: PostWithAuthor | undefined;
      comments: readonly Comment[] | undefined;
    };

/**
 * Turns the answers of both requests into the state of the page
 * - The API answers `[]` both for a post without comments and for a missing
 *   post: only the request of the post tells them apart.
 * - When that request failed, at least one comment proves that the post exists.
 */
export function getPostPageState(
  postResponse: Awaited<ReturnType<typeof fetchPost>>,
  commentsResponse: Awaited<ReturnType<typeof fetchPostComments>>,
): PostPageState {
  const loadedComments = commentsResponse.ok
    ? commentsResponse.value
    : undefined;

  if (postResponse.ok) {
    return {
      type: "ready",
      post: postResponse.value,
      comments: loadedComments,
    };
  }

  const { code } = postResponse.error;
  switch (code) {
    case "not_found":
      return { type: "post_not_exist" };
    // Status 200 with a body of another shape: the post exists
    case "external_api_invalid_response":
      return { type: "ready", post: undefined, comments: loadedComments };
    case "external_api_timeout":
    case "external_api_unavailable":
    case "external_api_rejected_request":
      return loadedComments !== undefined && loadedComments.length > 0
        ? { type: "ready", post: undefined, comments: loadedComments }
        : { type: "data_source_unavailable" };
    default:
      return code satisfies never;
  }
}
