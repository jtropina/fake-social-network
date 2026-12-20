import { afterEach, describe, expect, it, vi } from "vitest";

import { logIn } from "./session-actions";

const { startSession } = vi.hoisted(() => ({
  startSession: vi.fn<() => Promise<void>>(),
}));

vi.mock("@/entities/user/index.server", () => ({ startSession }));

afterEach(() => {
  startSession.mockReset();
});

describe("logIn", () => {
  it("starts the session", async () => {
    await logIn();

    expect(startSession).toHaveBeenCalledOnce();
  });
});
