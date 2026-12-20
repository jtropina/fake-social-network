"use client";

import {
  Button as AriaButton,
  composeRenderProps,
} from "react-aria-components";
import {
  ButtonTemplate,
  type ButtonTemplateProps,
  getButtonClassName,
} from "./button-template";
import type { ButtonProps as AriaButtonProps } from "react-aria-components";

export function Button({
  isPending = false,
  isDisabled = false,
  className,
  ...props
}: AriaButtonProps & ButtonTemplateProps) {
  return (
    <AriaButton
      {...props}
      isPending={isPending}
      // A pending button doesn't take a second press or a form submit
      isDisabled={isDisabled || isPending}
      className={composeRenderProps(className, (userClassName) =>
        getButtonClassName(props.children === undefined, userClassName),
      )}
    >
      <ButtonTemplate isPending={isPending} {...props} />
    </AriaButton>
  );
}
