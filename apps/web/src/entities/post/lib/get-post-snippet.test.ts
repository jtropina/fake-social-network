import { describe, expect, it } from "vitest";

import { POST_SNIPPET_WORD_COUNT } from "../config/constants";
import { getPostSnippet } from "./get-post-snippet";

function createText(wordCount: number): string {
  return Array.from({ length: wordCount }, (_, index) => `word${index}`).join(
    " ",
  );
}

describe("getPostSnippet", () => {
  it("returns a short text unchanged", () => {
    const body = createText(POST_SNIPPET_WORD_COUNT);

    expect(getPostSnippet(body)).toBe(body);
  });

  it("cuts a long text to the word limit and adds an ellipsis", () => {
    const body = createText(POST_SNIPPET_WORD_COUNT + 5);

    expect(getPostSnippet(body)).toBe(
      `${createText(POST_SNIPPET_WORD_COUNT)}…`,
    );
  });

  it("joins lines and collapses spaces", () => {
    expect(getPostSnippet("  first line\nsecond   line \n")).toBe(
      "first line second line",
    );
  });
});
