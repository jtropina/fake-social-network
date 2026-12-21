"use client";

import { use } from "react";
import { Badge } from "@/shared/ui/badge";
import { useJustPostedComments } from "./just-posted-comments-provider";

type CommentCountBadgeProps = {
  loadedCountPromise: Promise<number | undefined>;
};

/**
 * Number of the loaded and the just posted comments
 * @param loadedCountPromise - undefined when the comments failed to load: the
 * total is unknown, so there is no badge
 */
export function CommentCountBadge({
  loadedCountPromise,
}: CommentCountBadgeProps) {
  const loadedCount = use(loadedCountPromise);
  const { justPostedComments } = useJustPostedComments();

  return (
    loadedCount !== undefined && (
      <Badge>{loadedCount + justPostedComments.length}</Badge>
    )
  );
}
