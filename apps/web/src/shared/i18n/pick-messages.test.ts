import { describe, expect, expectTypeOf, it } from "vitest";

import { pickMessages } from "./pick-messages";

const messages = {
  Home: { title: "Home" },
  Post: { tabs: { post: "Post", comments: "Comments" } },
  Metadata: { title: "Site" },
};

// Never called: only the compiler looks at this call.
function pickUnknownNamespace() {
  // @ts-expect-error -- not a namespace of the messages
  return pickMessages(messages, ["Missing"]);
}

describe("pickMessages", () => {
  it("returns only the requested namespaces", () => {
    const picked = pickMessages(messages, ["Home", "Post"]);

    expect(picked).toEqual({ Home: messages.Home, Post: messages.Post });
    expectTypeOf(picked).toEqualTypeOf<
      Pick<typeof messages, "Home" | "Post">
    >();
  });

  it("keeps the messages of a namespace as they are", () => {
    const picked = pickMessages(messages, ["Post"]);

    expect(picked.Post).toBe(messages.Post);
  });

  it("returns an empty object for no namespaces", () => {
    expect(pickMessages(messages, [])).toEqual({});
  });

  it("rejects unknown namespaces", () => {
    expectTypeOf(pickUnknownNamespace).toBeFunction();
  });
});
