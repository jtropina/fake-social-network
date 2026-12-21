import { describe, expect, expectTypeOf, it } from "vitest";

import type { Comment } from "@/entities/comment";

import {
  type CommentFormErrorKey,
  type CommentFormValues,
  getCommentFieldError,
  parseCommentForm,
} from "./comment-form-schema";

// Comment form text: required, not shorter than this, without links
const TOO_SHORT_VALUES = ["a", "  a  ", "\n1\t"];

const LINK_VALUES = [
  "https://example.com",
  "See http://example.com/page for details",
  "HTTPS://EXAMPLE.COM",
  "ftp://files.example.com",
  "www.example.com",
  "Visit WWW.example.com",
  "mailto:someone@example.com",
];

// Not clickable: spaces break the link (allowed on purpose)
const BROKEN_LINK_VALUES = [
  "https:// example.com",
  "www. example.com",
  "example . com",
  "I like http and www",
  "Read the docs, e.g. the guide",
];

const VALID_VALUES = {
  title: "Great post",
  body: "Thanks for sharing.",
} satisfies CommentFormValues;

const EMAIL = "Name.Surname@example.com";

const INVALID_EMAILS = [
  "name",
  "name@",
  "@example.com",
  "name@example",
  "a b@example.com",
];

const FIELD_CASES = [
  { field: "title", errorKey: "nameRequired" },
  { field: "body", errorKey: "bodyRequired" },
] as const satisfies readonly {
  field: Exclude<keyof CommentFormValues, "email">;
  errorKey: CommentFormErrorKey;
}[];

describe("parseCommentForm", () => {
  it("returns trimmed values", () => {
    expect(
      parseCommentForm({
        title: `  ${VALID_VALUES.title}\n`,
        body: `\t${VALID_VALUES.body}  `,
      }),
    ).toEqual({ ok: true, values: VALID_VALUES });
  });

  it("returns safe values: no hidden characters, composed accents", () => {
    expect(
      parseCommentForm({
        title: "Caf\u0065\u0301 \u202Etxt",
        body: "<b>Hi</b>\u200B\r\nthere",
      }),
    ).toEqual({
      ok: true,
      values: { title: "Caf\u00E9 txt", body: "<b>Hi</b>\nthere" },
    });
  });

  it("drops fields the form doesn't have", () => {
    expect(parseCommentForm({ ...VALID_VALUES, postId: 1 })).toEqual({
      ok: true,
      values: VALID_VALUES,
    });
  });

  describe.each(FIELD_CASES)("$field", ({ field, errorKey }) => {
    const expectedResult = { ok: false, fieldErrors: { [field]: errorKey } };

    it.each([
      ["empty", ""],
      ["whitespace-only", " \n\t "],
      ["not a string", 42],
      ["null", null],
    ])("is required when %s", (_case, value) => {
      expect(parseCommentForm({ ...VALID_VALUES, [field]: value })).toEqual(
        expectedResult,
      );
    });

    it("is required when missing", () => {
      const { [field]: _missing, ...otherValues } = VALID_VALUES;

      expect(parseCommentForm(otherValues)).toEqual(expectedResult);
    });
  });

  describe.each(FIELD_CASES)("$field", ({ field }) => {
    it.each(TOO_SHORT_VALUES)("is too short when %j", (value) => {
      expect(parseCommentForm({ ...VALID_VALUES, [field]: value })).toEqual({
        ok: false,
        fieldErrors: { [field]: "tooShort" },
      });
    });

    it.each(LINK_VALUES)("doesn't allow a link in %j", (value) => {
      expect(parseCommentForm({ ...VALID_VALUES, [field]: value })).toEqual({
        ok: false,
        fieldErrors: { [field]: "linkNotAllowed" },
      });
    });
  });

  describe("email", () => {
    it("is returned trimmed, without hidden characters, in the same case", () => {
      expect(
        parseCommentForm({ ...VALID_VALUES, email: ` ${EMAIL}\u200B ` }),
      ).toEqual({ ok: true, values: { ...VALID_VALUES, email: EMAIL } });
    });

    it.each(["", "  "])("is required when %j", (email) => {
      expect(parseCommentForm({ ...VALID_VALUES, email })).toEqual({
        ok: false,
        fieldErrors: { email: "emailRequired" },
      });
    });

    it.each(INVALID_EMAILS)("is invalid when %j", (email) => {
      expect(parseCommentForm({ ...VALID_VALUES, email })).toEqual({
        ok: false,
        fieldErrors: { email: "emailInvalid" },
      });
    });
  });

  it("returns an error for every invalid field", () => {
    expect(parseCommentForm({ title: " ", body: "" })).toEqual({
      ok: false,
      fieldErrors: { title: "nameRequired", body: "bodyRequired" },
    });
  });

  it.each([null, undefined, "text"])(
    "requires every field when the input is %s",
    (input) => {
      expect(parseCommentForm(input)).toEqual({
        ok: false,
        fieldErrors: { title: "nameRequired", body: "bodyRequired" },
      });
    },
  );
});

describe("getCommentFieldError", () => {
  describe.each(FIELD_CASES)("$field", ({ field, errorKey }) => {
    it("returns null when filled", () => {
      expect(getCommentFieldError(field, VALID_VALUES[field])).toBeNull();
    });

    it("returns null when filled with spaces around", () => {
      expect(getCommentFieldError(field, "  text  ")).toBeNull();
    });

    it.each(["", "   ", "\u200B\uFEFF", " \u202E\u0000 "])(
      "returns the required error key when %j",
      (value) => {
        expect(getCommentFieldError(field, value)).toBe(errorKey);
      },
    );

    it("returns null at the minimum length", () => {
      expect(getCommentFieldError(field, " ab ")).toBeNull();
    });

    it.each(TOO_SHORT_VALUES)("returns tooShort when %j", (value) => {
      expect(getCommentFieldError(field, value)).toBe("tooShort");
    });

    it.each(LINK_VALUES)("returns linkNotAllowed when %j", (value) => {
      expect(getCommentFieldError(field, value)).toBe("linkNotAllowed");
    });

    it.each(BROKEN_LINK_VALUES)("returns null when %j", (value) => {
      expect(getCommentFieldError(field, value)).toBeNull();
    });
  });
});

describe("getCommentFieldError for email", () => {
  it("allows at most 254 characters", () => {
    const domain = `@${"b".repeat(60)}.${"c".repeat(60)}.${"d".repeat(60)}.com`;
    const longestEmail = domain.padStart(254, "a");

    expect(getCommentFieldError("email", longestEmail)).toBeNull();
    expect(getCommentFieldError("email", `a${longestEmail}`)).toBe(
      "emailInvalid",
    );
  });

  it("returns null when valid", () => {
    expect(getCommentFieldError("email", ` ${EMAIL} `)).toBeNull();
  });

  it.each(["", "  "])("returns emailRequired when %j", (value) => {
    expect(getCommentFieldError("email", value)).toBe("emailRequired");
  });

  it.each(INVALID_EMAILS)("returns emailInvalid when %j", (value) => {
    expect(getCommentFieldError("email", value)).toBe("emailInvalid");
  });
});

describe("types", () => {
  it("keeps the form fields in sync with Comment", () => {
    expectTypeOf<Required<CommentFormValues>>().toEqualTypeOf<
      Pick<Comment, keyof CommentFormValues>
    >();
  });
});
