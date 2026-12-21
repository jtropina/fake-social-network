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

type ButtonLinkProps = LinkProps & Omit<ButtonTemplateProps, "isPending">;

export function ButtonLink({ className, children, ...props }: ButtonLinkProps) {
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
