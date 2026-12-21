import { CircleUser, HatGlasses } from "lucide-react";
import type { ReactElement } from "react";
import type { UserRole } from "../model/user";
import { cn } from "@/shared/lib/style";

const SIZE_CLASS_NAMES = {
  small: "size-avatar-small",
  medium: "size-avatar-medium",
  large: "size-avatar-large",
} as const;

export type AvatarSize = keyof typeof SIZE_CLASS_NAMES;

type AvatarByUserRole = Record<
  UserRole,
  { className: string | undefined; icon: ReactElement }
>;
const AVATAR_BY_USER_ROLE = {
  user: {
    className: undefined,
    icon: (
      <CircleUser
        className="size-full [&>circle:first-child]:fill-background-secondary"
        strokeWidth={1.5}
      />
    ),
  },
  guest: {
    className: "border-2 border-current bg-background-secondary",
    icon: <HatGlasses className="size-1/2" />,
  },
} as const satisfies AvatarByUserRole;

type AvatarProps = {
  userRole: UserRole;
  size: AvatarSize;
};

export function Avatar({ userRole, size }: AvatarProps) {
  const { className, icon } = AVATAR_BY_USER_ROLE[userRole];

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full text-text-primary",
        SIZE_CLASS_NAMES[size],
        className,
      )}
    >
      {icon}
    </span>
  );
}
