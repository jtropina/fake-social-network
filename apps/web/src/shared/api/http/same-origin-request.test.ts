import { describe, expect, it } from "vitest";

import { isSameOriginRequest } from "./same-origin-request";

const URL_ON_SITE = "https://site.test/api/session";

function createRequest(headers: Record<string, string>): Request {
  return new Request(URL_ON_SITE, { method: "POST", headers });
}

describe("isSameOriginRequest", () => {
  it("accepts a request the site's own page sent", () => {
    expect(
      isSameOriginRequest(createRequest({ "Sec-Fetch-Site": "same-origin" })),
    ).toBe(true);
  });

  it.each(["cross-site", "same-site", "none"])(
    "rejects Sec-Fetch-Site %s",
    (fetchSite) => {
      expect(
        isSameOriginRequest(createRequest({ "Sec-Fetch-Site": fetchSite })),
      ).toBe(false);
    },
  );

  it("trusts Sec-Fetch-Site over Origin", () => {
    const request = createRequest({
      "Sec-Fetch-Site": "cross-site",
      Origin: "https://site.test",
    });

    expect(isSameOriginRequest(request)).toBe(false);
  });

  it("accepts the site's Origin when Sec-Fetch-Site is missing", () => {
    expect(
      isSameOriginRequest(createRequest({ Origin: "https://site.test" })),
    ).toBe(true);
  });

  it.each(["https://other.test", "http://site.test", "null"])(
    "rejects Origin %s when Sec-Fetch-Site is missing",
    (origin) => {
      expect(isSameOriginRequest(createRequest({ Origin: origin }))).toBe(
        false,
      );
    },
  );

  it("rejects a request without both headers", () => {
    expect(isSameOriginRequest(createRequest({}))).toBe(false);
  });
});
