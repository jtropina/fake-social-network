"use client";

import { type ComponentProps, useCallback, useState } from "react";
import { cn } from "@/shared/lib/style";
import { CommentItem } from "./comment-item";

// The background is wider than the text: it doesn't touch the letters
const BACKGROUND_CLASSNAME =
  "relative isolate before:absolute before:inset-y-0 before:-inset-x-12 before:-z-10 before:rounded-control";
const FOCUS_TARGET_CLASSNAME =
  "outline-none focus-visible:before:outline-2 focus-visible:before:outline-solid focus-visible:before:outline-accent";
const HIGHLIGHT_SEND_COMMENT_CLASSNAME =
  "before:bg-accent/10 before:animate-highlight-fade motion-reduce:before:[animation-duration:0s]";

/** Moves focus to the comment and scrolls the page to it */
function revealComment(element: HTMLLIElement | null) {
  if (element === null) {
    return;
  }

  const isMotionReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  element.focus({ preventScroll: true });
  element.scrollIntoView({
    block: "center",
    behavior: isMotionReduced ? "instant" : "smooth",
  });
}

type CommentListItemProps = ComponentProps<typeof CommentItem> & {
  isPosted: boolean;
};

/**
 * List item with a comment
 * @param isPosted - a just-posted comment: it gets focus, the page scrolls to
 * it, and its accent background fades out on its own (a newer posted comment
 * doesn't cut the fade short)
 */
export function CommentListItem({ isPosted, ...props }: CommentListItemProps) {
  // Set once, when the comment appears: later props don't restart it
  const [isHighlighted, setIsHighlighted] = useState(isPosted);
  const endHighlight = useCallback(() => setIsHighlighted(false), []);

  return (
    <li
      // A callback ref runs once, when the comment appears
      ref={isPosted ? revealComment : undefined}
      tabIndex={isPosted ? -1 : undefined}
      onAnimationEnd={isHighlighted ? endHighlight : undefined}
      className={cn(
        "py-list-item-divided",
        (isPosted || isHighlighted) && BACKGROUND_CLASSNAME,
        isPosted && FOCUS_TARGET_CLASSNAME,
        isHighlighted && HIGHLIGHT_SEND_COMMENT_CLASSNAME,
      )}
    >
      <CommentItem {...props} />
    </li>
  );
}
