import { afterEach, describe, expect, it, vi } from "vitest";

import {
  handleLogInRequest,
  handleLogOutRequest,
} from "./handle-session-request";

const { startSession, endSession } = vi.hoisted(() => ({
  startSession: vi.fn<() => Promise<void>>(),
  endSession: vi.fn<() => Promise<void>>(),
}));

vi.mock("./session", () => ({ startSession, endSession }));

function createRequest(
  method: "POST" | "DELETE",
  fetchSite: "same-origin" | "cross-site",
): Request {
  return new Request("https://site.test/api/session", {
    method,
    headers: { "Sec-Fetch-Site": fetchSite },
  });
}

afterEach(() => {
  startSession.mockReset();
  endSession.mockReset();
});

describe("handleLogInRequest", () => {
  it("starts the session", async () => {
    const response = await handleLogInRequest(
      createRequest("POST", "same-origin"),
    );

    expect(response.status).toBe(204);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(startSession).toHaveBeenCalledOnce();
    expect(endSession).not.toHaveBeenCalled();
  });

  it("rejects a request from another site", async () => {
    const response = await handleLogInRequest(
      createRequest("POST", "cross-site"),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: { code: "forbidden" },
    });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(startSession).not.toHaveBeenCalled();
  });
});

describe("handleLogOutRequest", () => {
  it("ends the session", async () => {
    const response = await handleLogOutRequest(
      createRequest("DELETE", "same-origin"),
    );

    expect(response.status).toBe(204);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(endSession).toHaveBeenCalledOnce();
    expect(startSession).not.toHaveBeenCalled();
  });

  it("rejects a request from another site", async () => {
    const response = await handleLogOutRequest(
      createRequest("DELETE", "cross-site"),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: { code: "forbidden" },
    });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(endSession).not.toHaveBeenCalled();
  });
});
