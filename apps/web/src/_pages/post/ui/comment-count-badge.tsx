"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { use, useEffect } from "react";
import type { Post } from "@/entities/post";
import type { User } from "@/entities/user";
import { Badge } from "@/shared/ui/badge";
import { useJustPostedComments } from "./just-posted-comments-provider";

// Who opened the Comments tab of which post, kept until the page reloads.
// Filled only in the browser: the server shares its modules between users.
const readCommentsKeys = new Set<string>();

type CommentCountBadgeProps = {
  postId: Post["id"];
  userId: User["id"] | undefined;
  loadedCountPromise: Promise<number | undefined>;
};

/**
 * Number of the loaded and the just posted comments
 * - It turns gray once the Comments tab is opened: the comments are read.
 * - Each user and the guest have their own read posts.
 * @param postId - post of the comments
 * @param userId - the logged-in user, undefined for a guest
 * @param loadedCountPromise - undefined when the comments failed to load: the
 * total is unknown, so there is no badge
 */
export function CommentCountBadge({
  postId,
  userId,
  loadedCountPromise,
}: CommentCountBadgeProps) {
  const loadedCount = use(loadedCountPromise);
  const { justPostedComments } = useJustPostedComments();
  const isCommentsTab = useSelectedLayoutSegment() === "comments";
  const readCommentsKey = `${userId ?? "guest"}:${postId}`;
  const isRead = isCommentsTab || readCommentsKeys.has(readCommentsKey);

  useEffect(() => {
    if (isCommentsTab) readCommentsKeys.add(readCommentsKey);
  }, [isCommentsTab, readCommentsKey]);

  return (
    loadedCount !== undefined && (
      <Badge tone={isRead ? "neutral" : "accent"}>
        {loadedCount + justPostedComments.length}
      </Badge>
    )
  );
}
