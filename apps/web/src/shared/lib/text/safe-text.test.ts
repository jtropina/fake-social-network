import { describe, expect, it } from "vitest";

import { toSafeText } from "./safe-text";

describe("toSafeText", () => {
  // React renders text escaped: markup stays as plain text, nothing runs
  it.each([
    "<script>alert(1)</script>",
    '<img src="x" onerror="alert(1)">',
    "<b>bold</b> &amp; a < b > c",
    "javascript:alert(1)",
  ])("keeps markup and code as plain text: %j", (text) => {
    expect(toSafeText(text)).toBe(text);
  });

  it("turns Windows and old Mac line breaks into \\n", () => {
    expect(toSafeText("one\r\ntwo\rthree\nfour")).toBe("one\ntwo\nthree\nfour");
  });

  it("keeps tabs and line breaks", () => {
    expect(toSafeText("a\tb\nc")).toBe("a\tb\nc");
  });

  it.each([
    ["null", "\u0000"],
    ["start of heading", "\u0001"],
    ["bell", "\u0007"],
    ["backspace", "\u0008"],
    ["vertical tab", "\u000B"],
    ["form feed", "\u000C"],
    ["escape", "\u001B"],
    ["unit separator", "\u001F"],
    ["delete", "\u007F"],
  ])("removes the %s control character", (_case, character) => {
    expect(toSafeText(`a${character}b`)).toBe("ab");
  });

  it("removes bidirectional embeddings and overrides", () => {
    expect(toSafeText("\u202Aa\u202Bb\u202Cc\u202Dd\u202Ee")).toBe("abcde");
  });

  it("removes invisible characters", () => {
    expect(toSafeText("\uFEFFa\u200Bb\u2060c")).toBe("abc");
  });

  it("makes a word with a zero-width space equal to the plain word", () => {
    expect(toSafeText("hel\u200Blo")).toBe("hello");
  });

  it.each([
    ["emoji joined by ZWJ", "👨‍👩‍👧 family"],
    ["emoji with a variation selector", "❤️"],
    ["Cyrillic and accents", "Привет, café"],
    ["a non-joiner inside a word", "می\u200Cخواهم"],
    ["bidirectional isolates", "Name: \u2067שלום\u2069!"],
  ])("keeps %s", (_case, text) => {
    expect(toSafeText(text)).toBe(text);
  });
});
