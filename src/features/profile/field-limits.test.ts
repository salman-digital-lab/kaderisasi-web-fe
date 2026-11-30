import { describe, expect, it } from "vitest";

import { instagramUsername, profileLengthError } from "./field-limits";
import { profileValidationErrors } from "./form-schema";

describe("instagramUsername", () => {
  it.each([
    ["https://www.instagram.com/some.member?igsh=MXg0ZGQ2cGZ6", "some.member"],
    ["instagram.com/some_member/", "some_member"],
    ["http://m.instagram.com/some.member#x", "some.member"],
    ["  @some.member ", "@some.member"],
    ["some.member", "some.member"],
    [
      "https://www.instagram.com/p/Cxyz123/",
      "https://www.instagram.com/p/Cxyz123/",
    ],
    ["https://example.com/some.member", "https://example.com/some.member"],
  ])("%s -> %s", (input, username) => {
    expect(instagramUsername(input)).toBe(username);
  });
});

describe("profileLengthError", () => {
  it("accepts a long Instagram link whose username fits", () => {
    expect(
      profileLengthError(
        "instagram",
        "https://www.instagram.com/some.member?igsh=MXg0ZGQ2cGZ6ZGQ2cGZ6ZGQ2",
      ),
    ).toBeUndefined();
  });
  it("rejects values longer than the column", () => {
    expect(profileLengthError("instagram", "a".repeat(51))).toMatch("50");
    expect(profileLengthError("whatsapp", "1".repeat(36))).toMatch("35");
    expect(profileLengthError("whatsapp", "1".repeat(35))).toBeUndefined();
  });
  it("counts characters, not UTF-16 units", () => {
    expect(profileLengthError("line", "😀".repeat(50))).toBeUndefined();
  });
  it("ignores fields without a limit and non-strings", () => {
    expect(profileLengthError("major", "a".repeat(500))).toBeUndefined();
    expect(profileLengthError("instagram", undefined)).toBeUndefined();
  });
});

describe("profile form schema", () => {
  it("reports an over-long TikTok value on its field", () => {
    const errors = profileValidationErrors({ tiktok: "a".repeat(51) });
    expect(errors.tiktok).toBe("Maksimal 50 karakter.");
  });
});
