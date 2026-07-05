import { describe, it, expect } from "vitest";
import { DEMO_USER_UID, isDemoUser, shouldUseDemoData } from "../lib/auth";

describe("demo user helpers", () => {
  it("recognizes the demo user and avoids remote storage", () => {
    expect(isDemoUser({ uid: DEMO_USER_UID })).toBe(true);
    expect(isDemoUser({ uid: "real-user" })).toBe(false);
    expect(shouldUseDemoData(null)).toBe(true);
    expect(shouldUseDemoData({ uid: DEMO_USER_UID })).toBe(true);
    expect(shouldUseDemoData({ uid: "real-user" })).toBe(false);
  });
});
