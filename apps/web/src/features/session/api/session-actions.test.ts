import { afterEach, describe, expect, it, vi } from "vitest";

import { logIn, logOut } from "./session-actions";

const { startSession, endSession } = vi.hoisted(() => ({
  startSession: vi.fn<() => Promise<void>>(),
  endSession: vi.fn<() => Promise<void>>(),
}));

vi.mock("@/entities/user/index.server", () => ({ startSession, endSession }));

afterEach(() => {
  startSession.mockReset();
  endSession.mockReset();
});

describe("logIn", () => {
  it("starts the session", async () => {
    await logIn();

    expect(startSession).toHaveBeenCalledOnce();
    expect(endSession).not.toHaveBeenCalled();
  });
});

describe("logOut", () => {
  it("ends the session", async () => {
    await logOut();

    expect(endSession).toHaveBeenCalledOnce();
    expect(startSession).not.toHaveBeenCalled();
  });
});
