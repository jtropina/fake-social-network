import type { Locale, Messages, useTranslations } from "next-intl";
import { describe, expectTypeOf, it } from "vitest";

import type { Locale as AppLocale } from "./config";
import type en from "./messages/en.json";

// Never called: only the compiler looks at these calls.
function translateUnknownKeys(getTranslator: typeof useTranslations) {
  const t = getTranslator("Metadata");
  t("description");
  // @ts-expect-error -- not a key of the namespace
  t("missing");
  // @ts-expect-error -- not a namespace of the dictionary
  getTranslator("Missing");
}

// The compiler runs these checks: typecheck fails when they break.
describe("dictionary types", () => {
  it("come from the English dictionary", () => {
    expectTypeOf<Messages>().toEqualTypeOf<typeof en>();
    expectTypeOf<Locale>().toEqualTypeOf<AppLocale>();
  });

  it("reject unknown namespaces and keys", () => {
    expectTypeOf(translateUnknownKeys).toBeFunction();
  });

  it("keep the exact text of each message", () => {
    // Arguments are parsed from the text, so it must not widen to string.
    // The text comes from en.d.json.ts: typecheck generates it first.
    expectTypeOf<
      Messages["Metadata"]["description"]
    >().not.toEqualTypeOf<string>();
  });
});
