import { describe, expect, it } from "vitest";

import { normalizeApiError } from "@/api/client/errors";

describe("normalizeApiError", () => {
  it("keeps known app error fields", () => {
    expect(
      normalizeApiError({
        message: "Unauthorized",
        status: 401,
        code: "AUTH_REQUIRED",
        details: { reason: "token-expired" },
      }),
    ).toEqual({
      message: "Unauthorized",
      status: 401,
      code: "AUTH_REQUIRED",
      details: { reason: "token-expired" },
    });
  });

  it("falls back safely for unknown errors", () => {
    expect(normalizeApiError(null, "Fallback")).toEqual({
      message: "Fallback",
    });
  });
});
