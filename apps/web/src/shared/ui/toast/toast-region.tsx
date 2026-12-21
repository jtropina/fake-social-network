"use client";

import { X } from "lucide-react";
import {
  Button,
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as AriaToastContent,
  UNSTABLE_ToastRegion as AriaToastRegion,
} from "react-aria-components";

import { toastQueue } from "./toast-queue";

type ToastRegionProps = {
  label: string;
  closeLabel: string;
};

/**
 * Shows the toasts from showToast(). Mounted once per page.
 * @param label - accessible name of the region
 * @param closeLabel - accessible name of the close button
 */
export function ToastRegion({ label, closeLabel }: ToastRegionProps) {
  return (
    <AriaToastRegion
      queue={toastQueue}
      aria-label={label}
      className="fixed end-16 bottom-16 flex flex-col gap-8 rounded-card outline-accent data-focus-visible:outline-2 data-focus-visible:outline-offset-2"
    >
      {({ toast }) => (
        <AriaToast
          toast={toast}
          className="flex max-w-sm items-center gap-12 rounded-control border border-border-control bg-background-secondary py-12 ps-16 pe-8 text-sm text-text-primary outline-accent data-focus-visible:outline-2 data-focus-visible:outline-offset-2"
        >
          <AriaToastContent className="flex-1">
            <Text slot="title">{toast.content.title}</Text>
          </AriaToastContent>
          <Button
            slot="close"
            aria-label={closeLabel}
            className="shrink-0 rounded-full p-4 text-text-secondary outline-accent data-focus-visible:outline-2 data-hovered:text-text-primary"
          >
            <X aria-hidden className="size-icon-small" />
          </Button>
        </AriaToast>
      )}
    </AriaToastRegion>
  );
}
