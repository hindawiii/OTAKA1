import { expect, test } from "bun:test";
import {
  computeDiminishingXpMultiplier,
  getGameLinkedRoomId,
  getTodayDateKey,
  isGameRoomPreview,
} from "./game-records";

test("applies anti-farming diminishing returns and personal-record bonus", () => {
  expect(computeDiminishingXpMultiplier(0, false)).toBe(1);
  expect(computeDiminishingXpMultiplier(2, false)).toBe(1);
  expect(computeDiminishingXpMultiplier(3, false)).toBe(0.5);
  expect(computeDiminishingXpMultiplier(5, false)).toBe(0.5);
  expect(computeDiminishingXpMultiplier(6, false)).toBe(0.25);

  expect(computeDiminishingXpMultiplier(0, true)).toBe(1.5);
  expect(computeDiminishingXpMultiplier(4, true)).toBe(0.75);
});

test("links language games to their learning rooms and reflects lock preview status", () => {
  expect(getGameLinkedRoomId("g_jp")).toBe("jp");
  expect(getGameLinkedRoomId("g_en")).toBe("en");
  expect(getGameLinkedRoomId("g7")).toBeNull();

  expect(isGameRoomPreview("g_jp")).toBe(false);
  expect(isGameRoomPreview("g_en")).toBe(true);
  expect(isGameRoomPreview("g7")).toBe(false);
});

test("formats local date key deterministically for daily run tracking", () => {
  expect(getTodayDateKey(new Date(2026, 11, 20, 9, 5))).toBe("2026-12-20");
});
