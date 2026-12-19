"use client";

import {
  Link as AriaLink,
  type LinkProps as AriaLinkProps,
} from "react-aria-components";
import { cn } from "@/shared/lib/style";
import { Avatar, type AvatarSize } from "./avatar";
import { userStrings } from "./strings";
import type { UserRole } from "@/entities/user";

const SIZE_CLASS_NAMES = {
  small: { offset: "ms-8", name: "text-sm font-semibold" },
  medium: { offset: "ms-12", name: "text-base font-semibold" },
  large: { offset: "ms-16", name: "text-heading-secondary" },
} as const satisfies Record<AvatarSize, { offset: string; name: string }>;

const BASE_CLASS_NAME = "inline-flex max-w-full min-w-0 items-center";
const LINK_CLASS_NAME =
  "group/badge cursor-pointer rounded-link-focus outline-none data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-accent";

type UserBadgeProps = AriaLinkProps & {
  type: UserRole;
  name?: string;
  email: string;
  size?: AvatarSize;
};

export function UserBadge({
  type,
  name,
  email,
  size = "medium",
  className,
  ...props
}: UserBadgeProps) {
  const isGuest = type === "guest";
  const isEmailVisible = isGuest;

  const sizeClassNames = SIZE_CLASS_NAMES[size];
  const rootClassName = cn(BASE_CLASS_NAME, LINK_CLASS_NAME, className);

  const username = email.split("@")[0];

  const href = isGuest ? `mailto:${email}` : `/profile/${username}}`;

  const content = (
    <>
      <Avatar userRole={type} size={size} />
      <span
        className={cn(
          "flex min-w-0 flex-col leading-tight",
          sizeClassNames.offset,
        )}
      >
        <span
          className={cn(
            sizeClassNames.name,
            "underline-offset-3 group-data-hovered/badge:text-accent group-data-hovered/badge:underline",
          )}
        >
          {isGuest ? `${userStrings.guestTag} ${username}` : name}
        </span>
        {isEmailVisible && email && (
          <span className="text-sm wrap-anywhere text-text-secondary">
            {email}
          </span>
        )}
      </span>
    </>
  );

  return (
    <AriaLink {...props} className={rootClassName} href={href}>
      {content}
    </AriaLink>
  );
}
