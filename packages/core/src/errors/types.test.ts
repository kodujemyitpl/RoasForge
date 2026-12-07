import { describe, expect, it } from "vitest";
import { isRoasForgeError, mapHttpStatus, RoasForgeError } from "./types.js";

describe("RoasForgeError", () => {
  it("serializes to JSON", () => {
    const err = new RoasForgeError("CONFIG", "bad", {
      platform: "google_ads",
      status: 400,
      details: { x: 1 },
    });
    expect(err.toJSON()).toMatchObject({
      code: "CONFIG",
      message: "bad",
      platform: "google_ads",
      status: 400,
    });
    expect(isRoasForgeError(err)).toBe(true);
    expect(isRoasForgeError(new Error("x"))).toBe(false);
  });

  it("maps HTTP statuses", () => {
    expect(mapHttpStatus(401, "no").code).toBe("AUTH_INVALID");
    expect(mapHttpStatus(403, "no").code).toBe("AUTH_INVALID");
    expect(mapHttpStatus(404, "gone").code).toBe("NOT_FOUND");
    expect(mapHttpStatus(429, "slow").retryable).toBe(true);
    expect(mapHttpStatus(500, "oops").retryable).toBe(true);
    expect(mapHttpStatus(400, "bad").retryable).toBe(false);
  });
});
