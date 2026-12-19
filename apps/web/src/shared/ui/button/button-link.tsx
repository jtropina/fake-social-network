"use client";

import {
  composeRenderProps,
  Link as AriaLink,
  type LinkProps,
} from "react-aria-components";
import {
  ButtonTemplate,
  type ButtonTemplateProps,
  getButtonClassName,
} from "./button-template";

export function ButtonLink({
  className,
  children,
  ...props
}: LinkProps & Omit<ButtonTemplateProps, "isPending">) {
  return (
    <AriaLink
      {...props}
      className={composeRenderProps(className, (userClassName) =>
        getButtonClassName(children === undefined, userClassName),
      )}
    >
      <ButtonTemplate isPending={false} {...props}>
        {children}
      </ButtonTemplate>
    </AriaLink>
  );
}
