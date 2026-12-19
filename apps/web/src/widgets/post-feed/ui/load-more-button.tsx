"use client";

import { Button } from "@/shared/ui/button";
import { postFeedStrings } from "./strings";

export function LoadMoreButton({
  isPending,
  hasError,
  onLoadMore,
}: {
  isPending: boolean;
  hasError: boolean;
  onLoadMore: () => void;
}) {
  return (
    <div className="mt-list-action flex flex-col items-center gap-12">
      {hasError && (
        <p role="alert" className="text-error">
          {postFeedStrings.loadMoreError}
        </p>
      )}
      <Button
        isPending={isPending}
        onPress={onLoadMore}
        className="max-sm:w-full"
      >
        {postFeedStrings.loadMore}
      </Button>
    </div>
  );
}
