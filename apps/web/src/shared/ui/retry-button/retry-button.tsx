"use client";

import { RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useTransition,
} from "react";
import { Button } from "@/shared/ui/button";

type RetryButtonProps = { children: ReactNode };

/**
 * Loads the data of the current route again
 * - Pending until the new content is ready, the rest of the page keeps its state.
 * - After a successful retry the button disappears: focus moves
 *   to the closest parent with `tabIndex={-1}`.
 */
export function RetryButton({ children }: RetryButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  const retry = useCallback(() => {
    startTransition(() => {
      router.refresh();
    });
  }, [router]);

  // A layout effect's cleanup runs while the button is still in the DOM
  useLayoutEffect(() => {
    const container = containerRef.current;
    return () => {
      if (container?.contains(document.activeElement)) {
        container.closest<HTMLElement>('[tabindex="-1"]')?.focus();
      }
    };
  }, []);

  return (
    <div ref={containerRef}>
      <Button icon={<RotateCw />} isPending={isPending} onPress={retry}>
        {children}
      </Button>
    </div>
  );
}
