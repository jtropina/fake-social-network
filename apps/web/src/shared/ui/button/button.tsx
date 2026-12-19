"use client";

import { Button as AriaButton } from "react-aria-components";
import {
  ButtonTemplate,
  type ButtonTemplateProps,
  getButtonClassName,
} from "./button-template";
import type { ButtonProps as AriaButtonProps } from "react-aria-components";

export function Button({
  isPending = false,
  className,
  ...props
}: AriaButtonProps & ButtonTemplateProps) {
  return (
    <AriaButton
      {...props}
      isPending={isPending}
      className={getButtonClassName(props.children === undefined, className)}
    >
      <ButtonTemplate isPending={isPending} {...props} />
    </AriaButton>
  );
}
