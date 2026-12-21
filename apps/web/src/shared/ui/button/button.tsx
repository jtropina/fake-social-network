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

type ButtonProps = AriaButtonProps & ButtonTemplateProps;

export function Button({
  isPending = false,
  className,
  ...props
}: ButtonProps) {
  return (
    <AriaButton
      {...props}
      isPending={isPending}
      className={composeRenderProps(className, (userClassName) =>
        getButtonClassName(props.children === undefined, userClassName),
      )}
    >
      <ButtonTemplate isPending={isPending} {...props} />
    </AriaButton>
  );
}
