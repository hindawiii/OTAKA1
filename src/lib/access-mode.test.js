import { describe, expect, test } from "bun:test";
import { CONTENT_REVIEW_MODE, entryDestination, canUsePrivateChat } from "./access-mode.ts";

describe("temporary content review access", () => {
  test("opens the app without sign-in during the approved review phase", () => {
    expect(CONTENT_REVIEW_MODE).toBe(true);
    expect(entryDestination(true)).toBe("/dashboard");
  });
  test("restores the single auth entry when review mode is disabled", () => {
    expect(entryDestination(false)).toBe("/auth");
  });
  test("does not give visitors private-chat access", () => {
    expect(canUsePrivateChat(null)).toBe(false);
    expect(canUsePrivateChat("signed-in-user")).toBe(true);
  });
});
