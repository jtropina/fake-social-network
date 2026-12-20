import { describe, expect, it } from "vitest";

import en from "./messages/en.json";
import ru from "./messages/ru.json";

// Argument names: the word after an opening brace
const ARGUMENT_PATTERN = /(?<=\{)\w+/g;

// Each message by its path, e.g. "Error.notFound.title", with its arguments
function getMessageArguments(
  messages: object,
  prefix = "",
): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(messages).flatMap(([key, value]) =>
      typeof value === "string"
        ? [
            [
              `${prefix}${key}`,
              (value.match(ARGUMENT_PATTERN) ?? []).toSorted((first, second) =>
                first.localeCompare(second),
              ),
            ],
          ]
        : Object.entries(getMessageArguments(value, `${prefix}${key}.`)),
    ),
  );
}

describe("dictionaries", () => {
  it.each([["ru", ru]])(
    "%s has the English messages and their arguments",
    (_, messages) => {
      expect(getMessageArguments(messages)).toEqual(getMessageArguments(en));
    },
  );
});
