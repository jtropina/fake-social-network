import type { ReactElement, ReactNode } from "react";
import { Spinner } from "@/shared/ui/spinner";
import { type ClassValue } from "clsx";
import { cn } from "@/shared/lib/style";

type ButtonTextProps = {
  children: ReactNode;
  icon?: ReactElement;
  iconPosition?: "start" | "end";
};

type ButtonIconOnlyProps = {
  children?: never;
  icon: ReactElement;
  iconPosition?: never;
  "aria-label": string;
};

export type ButtonTemplateProps = {
  icon?: ReactElement;
  iconPosition?: "start" | "end";
  isPending?: boolean;
} & (ButtonTextProps | ButtonIconOnlyProps);

export function ButtonTemplate({
  icon,
  iconPosition = "start",
  isPending = false,
  children,
}: ButtonTemplateProps) {
  if (!icon) {
    return (
      <>
        <span className={isPending ? "opacity-0" : undefined}>{children}</span>
        {isPending && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner />
          </span>
        )}
      </>
    );
  }

  const iconElement = (
    <span aria-hidden="true" className="flex shrink-0 *:size-icon-small">
      {isPending ? <Spinner /> : icon}
    </span>
  );

  return (
    <>
      {iconPosition === "start" && iconElement}
      {children}
      {iconPosition === "end" && iconElement}
    </>
  );
}

// Styles

const BASE_CLASS_NAME =
  "relative inline-flex cursor-pointer items-center justify-center gap-8 rounded-control border border-transparent font-semibold outline-none motion-safe:transition-colors motion-safe:duration-150 data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-accent data-disabled:cursor-not-allowed data-disabled:opacity-60 data-pending:cursor-progress";
const TEXT_ICON_CLASSNAME = "min-h-touch-target px-24 py-8";
const ICON_ONLY_CLASSNAME = "size-touch-target shrink-0";
const PRIMARY_THEME =
  "bg-accent text-text-accent data-hovered:bg-accent/90 data-pressed:bg-accent/90";

export const getButtonClassName = (
  isIconOnly: boolean,
  className: ClassValue,
): string =>
  cn(
    BASE_CLASS_NAME,
    isIconOnly ? ICON_ONLY_CLASSNAME : TEXT_ICON_CLASSNAME,
    PRIMARY_THEME,
    className,
  );
