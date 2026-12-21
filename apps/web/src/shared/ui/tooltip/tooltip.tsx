"use client";

import {
  composeRenderProps,
  Tooltip as AriaTooltip,
  type TooltipProps as AriaTooltipProps,
} from "react-aria-components";
import { cn } from "@/shared/lib/style";

// Distance to the trigger: its focus outline stays visible
const TOOLTIP_OFFSET_PX = 8;

/** Goes into a TooltipTrigger of React Aria, after the element it describes */
export function Tooltip({ className, ...props }: AriaTooltipProps) {
  return (
    <AriaTooltip
      offset={TOOLTIP_OFFSET_PX}
      {...props}
      className={composeRenderProps(className, (userClassName) =>
        cn(
          "max-w-xs rounded-control border border-border-control bg-background-secondary px-12 py-8 text-sm text-pretty text-text-primary",
          userClassName,
        ),
      )}
    />
  );
}
