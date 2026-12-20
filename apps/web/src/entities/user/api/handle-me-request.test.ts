import { afterEach, describe, expect, it, vi } from "vitest";

import { currentUser } from "../model/user";
import { handleMeRequest } from "./handle-me-request";

const { hasSession } = vi.hoisted(() => ({
  hasSession: vi.fn<() => Promise<boolean>>(),
}));

vi.mock("./session", () => ({ hasSession }));

afterEach(() => {
  hasSession.mockReset();
});

describe("handleMeRequest", () => {
  it("answers with the current user to a logged-in browser", async () => {
    hasSession.mockResolvedValue(true);

    const response = await handleMeRequest();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(currentUser);
  });

  it("answers ErrorCode.unauthorized to a guest", async () => {
    hasSession.mockResolvedValue(false);

    const response = await handleMeRequest();

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: { code: "unauthorized" },
    });
  });

  it.each([
    ["a logged-in browser", true],
    ["a guest", false],
  ])("forbids caching the answer to %s", async (_, isLoggedIn) => {
    hasSession.mockResolvedValue(isLoggedIn);

    const response = await handleMeRequest();

    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
