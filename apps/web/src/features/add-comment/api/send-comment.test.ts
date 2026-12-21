import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { currentUser } from "@/entities/user";
import {
  buildPostResponse,
  buildUserResponse,
} from "@/shared/api/index.testing";
import { respondToFetch } from "@/shared/lib/test";

import { SEND_FAILURE_WORD } from "../config/comment-form";
import { sendComment } from "./send-comment";

const { hasSession } = vi.hoisted(() => ({
  hasSession: vi.fn<() => Promise<boolean>>(),
}));

vi.mock("@/entities/user/index.server", () => ({ hasSession }));

const INPUT = {
  postId: 7,
  title: "Nice post",
  body: "Thanks for sharing.",
} as const satisfies Parameters<typeof sendComment>[0];

const POST_URL = `https://jsonplaceholder.typicode.com/posts/${INPUT.postId}`;

const GUEST_INPUT = { ...INPUT, email: "Guest@example.com" } as const;

// The API gives this id to every new comment
const API_COMMENT_ID = 501;

function respondToPostRequest(createResponse: () => Response) {
  respondToFetch((request) =>
    request.method === "GET" && request.url === `${POST_URL}?_expand=user`
      ? createResponse()
      : undefined,
  );
}

function respondWithPost() {
  respondToPostRequest(() =>
    Response.json({
      ...buildPostResponse({ id: INPUT.postId }),
      user: buildUserResponse(),
    }),
  );
}

/** Answers the check of a guest's email: the users who have it. */
function respondWithEmailOwners(owners: { email: string }[]) {
  respondToFetch((request) =>
    new URL(request.url).pathname === "/users"
      ? Response.json(owners, {
          headers: { "X-Total-Count": String(owners.length) },
        })
      : undefined,
  );
}

/** Answers like the API: echoes the sent fields. Returns the sent bodies. */
function respondToCommentRequest(): unknown[] {
  const sentBodies: unknown[] = [];
  respondToFetch(async (request) => {
    if (request.method !== "POST" || request.url !== `${POST_URL}/comments`) {
      return undefined;
    }
    const body: object = await request.json();
    sentBodies.push(body);
    return Response.json(
      { ...body, postId: String(INPUT.postId), id: API_COMMENT_ID },
      { status: 201 },
    );
  });
  return sentBodies;
}

beforeEach(() => {
  hasSession.mockResolvedValue(true);
});

afterEach(() => {
  hasSession.mockReset();
});

describe("sendComment", () => {
  it("sends the comment with the email from the profile", async () => {
    respondWithPost();
    const sentBodies = respondToCommentRequest();

    const result = await sendComment(INPUT);

    expect(sentBodies).toEqual([
      { name: INPUT.title, body: INPUT.body, email: currentUser.email },
    ]);
    // Strict: the id of the API isn't unique, so it isn't returned
    expect(result).toStrictEqual({
      ok: true,
      value: {
        comment: { ...INPUT, email: currentUser.email },
        isGuest: false,
      },
    });
  });

  it("sends the clean title and text", async () => {
    respondWithPost();
    const sentBodies = respondToCommentRequest();

    await sendComment({
      ...INPUT,
      title: `  ${INPUT.title}\n`,
      body: `\t${INPUT.body}\u200B  `,
    });

    expect(sentBodies).toEqual([
      expect.objectContaining({ name: INPUT.title, body: INPUT.body }),
    ]);
  });

  it.each([GUEST_INPUT.email, "not an email"])(
    "ignores the email %j sent by the browser of a logged-in user",
    async (email) => {
      respondWithPost();
      const sentBodies = respondToCommentRequest();

      await sendComment({ ...INPUT, email });

      expect(sentBodies).toEqual([
        expect.objectContaining({ email: currentUser.email }),
      ]);
    },
  );

  // The fetch guard fails a test that sends a request without a responder
  it.each([
    ["a missing input", undefined],
    ["an input that isn't an object", "text"],
    ["no post id", { ...INPUT, postId: undefined }],
    ["a post id of another type", { ...INPUT, postId: "7" }],
    ["a zero post id", { ...INPUT, postId: 0 }],
    ["a negative post id", { ...INPUT, postId: -1 }],
    ["a fractional post id", { ...INPUT, postId: 1.5 }],
    ["a blank title", { ...INPUT, title: " " }],
    ["a text with a link", { ...INPUT, body: "https://example.com" }],
  ])("rejects %s and sends nothing", async (_case, input) => {
    // @ts-expect-error -- a direct request to the action can hold any data
    const result = await sendComment(input);

    expect(result).toEqual({ ok: false, error: { code: "invalid_input" } });
  });

  describe("from a guest", () => {
    beforeEach(() => {
      hasSession.mockResolvedValue(false);
    });

    it("sends the comment with the entered email", async () => {
      respondWithEmailOwners([]);
      respondWithPost();
      const sentBodies = respondToCommentRequest();

      const result = await sendComment(GUEST_INPUT);

      expect(sentBodies).toEqual([
        { name: INPUT.title, body: INPUT.body, email: GUEST_INPUT.email },
      ]);
      expect(result).toStrictEqual({
        ok: true,
        value: { comment: GUEST_INPUT, isGuest: true },
      });
    });

    it.each([
      ["a missing", {}],
      ["an empty", { email: "" }],
      ["an invalid", { email: "guest@" }],
      ["too long an", { email: `${"a".repeat(250)}@example.com` }],
    ])("rejects %s email and sends nothing", async (_case, fields) => {
      const result = await sendComment({ ...INPUT, ...fields });

      expect(result).toEqual({ ok: false, error: { code: "invalid_input" } });
    });

    it("rejects the email of a registered user", async () => {
      const user = buildUserResponse({ id: 2 });
      respondWithEmailOwners([user]);
      respondWithPost();

      const result = await sendComment({ ...INPUT, email: user.email });

      // Strict: no data of the user
      expect(result).toStrictEqual({
        ok: false,
        error: {
          code: "invalid_input",
          fieldErrors: { email: ["emailRegistered"] },
        },
      });
    });

    it("sends nothing when the email can't be checked", async () => {
      respondWithPost();
      respondToFetch((request) =>
        new URL(request.url).pathname === "/users"
          ? Response.json({}, { status: 503 })
          : undefined,
      );

      const result = await sendComment(GUEST_INPUT);

      expect(result).toEqual({
        ok: false,
        error: { code: "external_api_unavailable" },
      });
    });

    it("doesn't send a comment to a missing post", async () => {
      respondWithEmailOwners([]);
      respondToPostRequest(() => Response.json({}, { status: 404 }));

      const result = await sendComment(GUEST_INPUT);

      expect(result).toEqual({ ok: false, error: { code: "not_found" } });
    });
  });

  it.each([
    ["missing", 404, "not_found"],
    ["unavailable", 503, "external_api_unavailable"],
  ])(
    "doesn't send a comment to a post that is %s",
    async (_case, status, code) => {
      respondToPostRequest(() => Response.json({}, { status }));

      const result = await sendComment(INPUT);

      expect(result).toEqual({ ok: false, error: { code } });
    },
  );

  // The fetch guard fails a test that sends a request without a responder
  describe.each([
    ["a guest", false, GUEST_INPUT],
    ["a logged-in user", true, INPUT],
  ])("with the failure word in the title from %s", (_case, isUser, input) => {
    beforeEach(() => {
      hasSession.mockResolvedValue(isUser);
    });

    it.each([
      SEND_FAILURE_WORD,
      SEND_FAILURE_WORD.toUpperCase(),
      `Please, ${SEND_FAILURE_WORD}!`,
      `(${SEND_FAILURE_WORD})-test`,
    ])("reproduces a sending error for %j, sends nothing", async (title) => {
      const result = await sendComment({ ...input, title });

      expect(result).toEqual({
        ok: false,
        error: { code: "external_api_unavailable" },
      });
    });
  });

  it.each([
    ["title", `${SEND_FAILURE_WORD}ure`],
    ["title", `de${SEND_FAILURE_WORD}`],
    ["body", SEND_FAILURE_WORD],
  ])("sends a comment with the %s %j", async (field, text) => {
    respondWithPost();
    const sentBodies = respondToCommentRequest();

    const result = await sendComment({ ...INPUT, [field]: text });

    expect(result.ok).toBe(true);
    expect(sentBodies).toHaveLength(1);
  });

  it("returns the error of a failed send", async () => {
    respondWithPost();
    respondToFetch((request) =>
      request.method === "POST"
        ? Response.json({}, { status: 503 })
        : undefined,
    );

    const result = await sendComment(INPUT);

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_unavailable" },
    });
  });
});
