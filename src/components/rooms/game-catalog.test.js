import { expect, test } from "bun:test";
import { GAMES, GAME_CATEGORY_COUNT } from "./game-catalog.ts";

test("the available catalog contains all implemented anime and language games", () => {
  expect(GAMES.map((game) => game.id)).toEqual([
    "g_jp",
    "g_en",
    "g_listen",
    "g_match",
    "g7",
    "g10",
  ]);
});

test("category statistics match the derived distinct categories", () => {
  expect(GAME_CATEGORY_COUNT).toBe(3);
});
