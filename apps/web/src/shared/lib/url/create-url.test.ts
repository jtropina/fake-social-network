import { describe, expect, it } from "vitest";

import { createUrl } from "./create-url";

const ORIGIN = "https://example.com";

describe("createUrl", () => {
  describe("with a URL base", () => {
    it("returns a URL with the path", () => {
      const url = createUrl(new URL(ORIGIN), "/posts/1");

      expect(url).toBeInstanceOf(URL);
      expect(url.href).toBe(`${ORIGIN}/posts/1`);
    });

    it("appends the path to the base path", () => {
      expect(createUrl(new URL(`${ORIGIN}/api/`), "/posts").href).toBe(
        `${ORIGIN}/api/posts`,
      );
    });

    it("doesn't change the base", () => {
      const base = new URL(ORIGIN);

      createUrl(base, "/posts", { page: 2 });

      expect(base.href).toBe(`${ORIGIN}/`);
    });

    it("adds the query", () => {
      expect(createUrl(new URL(ORIGIN), "/posts", { page: 2 }).href).toBe(
        `${ORIGIN}/posts?page=2`,
      );
    });
  });

  describe("with a string base", () => {
    it("returns the base path without a path", () => {
      expect(createUrl("/api/posts")).toBe("/api/posts");
    });

    it("joins the paths with one slash", () => {
      expect(createUrl("/api/", "/posts")).toBe("/api/posts");
      expect(createUrl("/api", "posts")).toBe("/api/posts");
    });

    it("keeps an absolute base", () => {
      expect(createUrl(ORIGIN, "/posts")).toBe(`${ORIGIN}/posts`);
    });
  });

  describe("query", () => {
    it("keeps the keys in order", () => {
      expect(createUrl("/posts", "", { page: 2, sort: "title" })).toBe(
        "/posts?page=2&sort=title",
      );
    });

    it("leaves out a key without a value", () => {
      expect(createUrl("/posts", "", { page: 1, author: undefined })).toBe(
        "/posts?page=1",
      );
    });

    it("keeps zero and an empty string", () => {
      expect(createUrl("/posts", "", { offset: 0, q: "" })).toBe(
        "/posts?offset=0&q=",
      );
    });

    it("leaves no question mark without values", () => {
      expect(createUrl("/posts", "", { author: undefined })).toBe("/posts");
      expect(createUrl(new URL(ORIGIN), "/posts", {}).href).toBe(
        `${ORIGIN}/posts`,
      );
    });
  });
});
