"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/shared/ui/button";

type LoadMoreButtonProps = {
  isPending: boolean;
  hasError: boolean;
  onLoadMore: () => void;
};

export function LoadMoreButton({
  isPending,
  hasError,
  onLoadMore,
}: LoadMoreButtonProps) {
  const t = useTranslations("PostFeed");

  return (
    <div className="mt-list-action flex flex-col items-center gap-12">
      {hasError && (
        <p role="alert" className="text-error">
          {t("loadMoreError")}
        </p>
      )}
      <Button
        isPending={isPending}
        onPress={onLoadMore}
        className="max-sm:w-full"
      >
        {t("loadMore")}
      </Button>
    </div>
  );
}
