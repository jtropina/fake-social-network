"use client";

import { useTranslations } from "next-intl";
import {
  composeRenderProps,
  Link as AriaLink,
  type LinkProps as AriaLinkProps,
} from "react-aria-components";
import { ROUTES } from "@/shared/config";
import { cn } from "@/shared/lib/style";
import { Avatar, type AvatarSize } from "./avatar";
import type { User, UserRole } from "@/entities/user";

const SIZE_CLASS_NAMES = {
  small: { offset: "ms-4", name: "text-sm font-semibold" },
  medium: { offset: "ms-8", name: "text-base font-semibold" },
  large: { offset: "ms-12", name: "text-heading-secondary" },
} as const satisfies Record<AvatarSize, { offset: string; name: string }>;

const BASE_CLASS_NAME = "inline-flex max-w-full min-w-0 items-center";
const LINK_CLASS_NAME = "group/badge cursor-pointer outline-none";

type UserBadgeUserProps = {
  type: Extract<UserRole, "user">;
  userId: User["id"];
  name: User["name"];
  email?: User["email"];
};

type UserBadgeGuestProps = {
  type: Extract<UserRole, "guest">;
  userId?: never;
  name?: never;
  email: User["email"];
};

type UserBadgeProps = AriaLinkProps & {
  size?: AvatarSize;
} & (UserBadgeUserProps | UserBadgeGuestProps);

export function UserBadge({
  type,
  userId,
  name,
  email,
  size = "medium",
  className,
  ...props
}: UserBadgeProps) {
  const t = useTranslations("User");
  const isGuest = type === "guest";
  const isEmailVisible = isGuest || email !== undefined;

  const sizeClassNames = SIZE_CLASS_NAMES[size];

  const username = isGuest ? (email.split("@")[0] ?? "") : "";

  const href = isGuest ? `mailto:${email}` : ROUTES.users.profile(userId);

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
            "underline-offset-3 group-data-hovered/badge:text-accent group-data-hovered/badge:underline group-data-focus-visible/badge:text-accent group-data-focus-visible/badge:underline",
          )}
        >
          {isGuest ? t("guestName", { username }) : name}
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
    <AriaLink
      {...props}
      className={composeRenderProps(className, (userClassName) =>
        cn(BASE_CLASS_NAME, LINK_CLASS_NAME, userClassName),
      )}
      href={href}
    >
      {content}
    </AriaLink>
  );
}
