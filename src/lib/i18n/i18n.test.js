import { describe, expect, test } from "bun:test";
import { arDict } from "./locales/ar";
import { enDict } from "./locales/en";
import {
  LOCALE_BOOT_SCRIPT,
  LOCALE_STORAGE_KEY,
  getDictionary,
  getDirection,
  interpolate,
  loadDictionary,
} from "./core.ts";

function collectLeafPaths(obj, prefix = "") {
  const entries = [];
  if (Array.isArray(obj)) {
    obj.forEach((item, index) => {
      const path = `${prefix}[${index}]`;
      if (item !== null && typeof item === "object") {
        entries.push(...collectLeafPaths(item, path));
      } else {
        entries.push([path, item]);
      }
    });
    return entries.sort(([a], [b]) => a.localeCompare(b));
  }
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object") {
      entries.push(...collectLeafPaths(value, path));
    } else {
      entries.push([path, value]);
    }
  }
  return entries.sort(([a], [b]) => a.localeCompare(b));
}

describe("OTAKA bilingual i18n core & dictionary parity", () => {
  test("ar and en dictionaries have identical recursive key structure", () => {
    const arEntries = collectLeafPaths(arDict);
    const enEntries = collectLeafPaths(enDict);

    expect(arEntries.map(([path]) => path)).toEqual(enEntries.map(([path]) => path));
    expect(arEntries.length).toBeGreaterThan(40);
  });

  test("no empty or non-string leaf values exist in either dictionary", () => {
    for (const [path, val] of collectLeafPaths(arDict)) {
      expect(typeof val, `ar.${path}`).toBe("string");
      expect(val.trim().length, `ar.${path} empty`).toBeGreaterThan(0);
    }
    for (const [path, val] of collectLeafPaths(enDict)) {
      expect(typeof val, `en.${path}`).toBe("string");
      expect(val.trim().length, `en.${path} empty`).toBeGreaterThan(0);
    }
  });

  test("direction and lazy dictionary lookup resolve accurately per locale", async () => {
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("en")).toBe("ltr");
    expect(getDictionary("ar")).toBe(arDict);

    const loadedEn = await loadDictionary("en");
    expect(loadedEn).toBe(enDict);
    expect(getDictionary("en")).toBe(enDict);
  });

  test("interpolate replaces placeholders safely without leaking undefined", () => {
    expect(interpolate("مرحباً {{name}} ({{count}})", { name: "أوتاكي", count: 7 })).toBe(
      "مرحباً أوتاكي (7)",
    );
    expect(interpolate("Hello {{missing}}!", {})).toBe("Hello !");
    expect(interpolate("Static label")).toBe("Static label");
  });

  test("boot script synchronizes html lang and dir from localStorage before paint", () => {
    expect(LOCALE_STORAGE_KEY).toBe("otk:lang");
    expect(LOCALE_BOOT_SCRIPT).toContain(LOCALE_STORAGE_KEY);
    expect(LOCALE_BOOT_SCRIPT).toContain("document.documentElement");
    expect(LOCALE_BOOT_SCRIPT).toContain("'ltr':'rtl'");
  });
});
