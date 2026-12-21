import { describe, expect, it, vi } from "vitest";

import { respondToFetch } from "@/shared/lib/test";

import { buildUserResponse } from "./testing/responses";
import { isEmailRegistered } from "./users";

const USERS_URL = "https://jsonplaceholder.typicode.com/users";

/** Filters the users like the API: by a case-insensitive regular expression */
function respondWithUsers(users: readonly { email: string }[]) {
  respondToFetch((request) => {
    const pattern = new URL(request.url).searchParams.get("email_like");
    if (pattern === null) return undefined;
    const foundUsers = users.filter(({ email }) =>
      new RegExp(pattern, "i").test(email),
    );
    return Response.json(foundUsers, {
      headers: { "X-Total-Count": String(foundUsers.length) },
    });
  });
}

describe("isEmailRegistered", () => {
  it("asks for one user with the whole escaped email, without caching", async () => {
    // ^\x61\.b\+c\x40example\.com$ (escape() also escapes the first letter and @)
    const url = `${USERS_URL}?email_like=%5E%5Cx61%5C.b%5C%2Bc%5Cx40example%5C.com%24&_page=1&_limit=1`;
    respondToFetch((request) =>
      request.url === url
        ? Response.json([], { headers: { "X-Total-Count": "0" } })
        : undefined,
    );

    const result = await isEmailRegistered("a.b+c@example.com");

    expect(result).toEqual({ ok: true, value: false });
    expect(vi.mocked(fetch).mock.calls[0]?.[1]?.next?.revalidate).toBe(0);
  });

  it("finds a user in another letter case", async () => {
    const user = buildUserResponse();
    respondWithUsers([user]);

    const result = await isEmailRegistered(user.email.toUpperCase());

    // Strict: no data of the user
    expect(result).toStrictEqual({ ok: true, value: true });
  });

  it.each([
    ["a part of a registered email", "a@example.com"],
    ["a registered email with another character for the dot", "aa@exampleXcom"],
  ])("doesn't find %s", async (_case, email) => {
    respondWithUsers([{ email: "aa@example.com" }]);

    const result = await isEmailRegistered(email);

    expect(result).toEqual({ ok: true, value: false });
  });

  it("returns the error of a failed request", async () => {
    respondToFetch(() => Response.json({}, { status: 500 }));

    const result = await isEmailRegistered("a@example.com");

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_unavailable" },
    });
  });
});
