import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  MOCK_SEND_COMMENT_DELAY_MS,
  MOCK_SEND_COMMENT_FAILURE_WORD,
} from "../config/send-comment";
import {
  type SendCommentInput,
  type SendCommentResult,
  sendComment,
} from "./send-comment";

const INPUT = {
  postId: 1,
  title: "Nice post",
  body: "Thanks for sharing.",
  email: "Sincere@april.biz",
} as const satisfies SendCommentInput;

beforeEach(() => {
  vi.useFakeTimers();
});

// No request: the test setup's fetch guard fails any test that sends one
afterEach(() => {
  vi.useRealTimers();
});

/** Sends the input and lets the whole delay pass */
async function sendAndWait(input: SendCommentInput) {
  const pending = sendComment(input);
  await vi.advanceTimersByTimeAsync(MOCK_SEND_COMMENT_DELAY_MS);
  return pending;
}

describe("sendComment", () => {
  it("answers only after the delay", async () => {
    const onSettled = vi.fn<(result: SendCommentResult) => void>();
    void sendComment(INPUT).then(onSettled);

    await vi.advanceTimersByTimeAsync(MOCK_SEND_COMMENT_DELAY_MS - 1);
    expect(onSettled).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(onSettled).toHaveBeenCalledOnce();
  });

  it("returns the new comment with the sent title and text", async () => {
    const result = await sendAndWait(INPUT);

    expect(result).toEqual({
      ok: true,
      comment: {
        postId: INPUT.postId,
        id: expect.any(Number),
        title: INPUT.title,
        email: INPUT.email,
        body: INPUT.body,
      },
    });
  });

  it("trims the title and text", async () => {
    const result = await sendAndWait({
      ...INPUT,
      title: `  ${INPUT.title}\n`,
      body: `\t${INPUT.body}  `,
    });

    expect(result).toMatchObject({
      ok: true,
      comment: { title: INPUT.title, body: INPUT.body },
    });
  });

  it("gives each new comment a new, greater id", async () => {
    const first = await sendAndWait(INPUT);
    const second = await sendAndWait(INPUT);

    if (!first.ok || !second.ok) {
      throw new Error("Expected both comments to be sent");
    }
    expect(second.comment.id).toBeGreaterThan(first.comment.id);
  });

  it.each([
    MOCK_SEND_COMMENT_FAILURE_WORD,
    `Please ${MOCK_SEND_COMMENT_FAILURE_WORD.toUpperCase()} now`,
    `It will ${MOCK_SEND_COMMENT_FAILURE_WORD}!`,
  ])("fails when the title is %o", async (title) => {
    const result = await sendAndWait({ ...INPUT, title });

    expect(result).toEqual({ ok: false, error: "comment_not_sent" });
  });

  it.each([
    `${MOCK_SEND_COMMENT_FAILURE_WORD}ure`,
    `de${MOCK_SEND_COMMENT_FAILURE_WORD}`,
  ])("sends a title that only contains the word inside %o", async (title) => {
    const result = await sendAndWait({ ...INPUT, title });

    expect(result).toMatchObject({ ok: true });
  });

  it("ignores the failure word in the text", async () => {
    const result = await sendAndWait({
      ...INPUT,
      body: MOCK_SEND_COMMENT_FAILURE_WORD,
    });

    expect(result).toMatchObject({ ok: true });
  });

  it("rejects with the abort reason and stops the timer", async () => {
    const controller = new AbortController();
    const reason = new DOMException("Left the page", "AbortError");
    const pending = sendComment(INPUT, { signal: controller.signal });

    controller.abort(reason);

    await expect(pending).rejects.toBe(reason);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("rejects at once when the signal is already aborted", async () => {
    const reason = new DOMException("Left the page", "AbortError");

    await expect(
      sendComment(INPUT, { signal: AbortSignal.abort(reason) }),
    ).rejects.toBe(reason);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("ignores an abort after the answer", async () => {
    const controller = new AbortController();
    const pending = sendComment(INPUT, { signal: controller.signal });
    await vi.advanceTimersByTimeAsync(MOCK_SEND_COMMENT_DELAY_MS);

    controller.abort();

    await expect(pending).resolves.toMatchObject({ ok: true });
  });
});
