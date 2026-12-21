export type User = {
  id: number;
  name: string;
  email: string;
};

/** User data safe to show other users (no email) */
export type PublicUser = Pick<User, "id" | "name">;

export type UserRole = "user" | "guest";

/** Current user: always user 1, the login is fake (no password) */
export const currentUser = {
  id: 1,
  name: "Leanne Graham",
  email: "Sincere@april.biz",
} as const satisfies User;
