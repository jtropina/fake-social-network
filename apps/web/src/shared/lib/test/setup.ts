import { afterEach, beforeEach } from "vitest";

import { assertNoUnhandledFetch, startFetchGuard } from "./fetch-guard";

beforeEach(startFetchGuard);
afterEach(assertNoUnhandledFetch);
