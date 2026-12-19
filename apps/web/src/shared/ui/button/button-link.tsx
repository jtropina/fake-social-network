"use client";

import { Link as AriaLink, type LinkProps } from "react-aria-components";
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
      className={getButtonClassName(children === undefined, className)}
    >
      <ButtonTemplate isPending={false} {...props}>
        {children}
      </ButtonTemplate>
    </AriaLink>
  );
}
