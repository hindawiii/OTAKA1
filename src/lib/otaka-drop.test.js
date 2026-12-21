import { describe, expect, it } from "bun:test";
import {
  buildDropShareUrl,
  computeTransferPercent,
  DROP_CODE_LENGTH,
  formatDropBytes,
  generateDropCode,
  isValidDropCode,
  normalizeDropCode,
  sanitizeDropFilename,
} from "./otaka-drop";

describe("OTAKA Drop pure helpers", () => {
  it("generates valid 6-digit numeric pairing codes", () => {
    for (let i = 0; i < 20; i += 1) {
      const code = generateDropCode();
      expect(code.length).toBe(DROP_CODE_LENGTH);
      expect(isValidDropCode(code)).toBe(true);
    }
  });

  it("normalizes and validates user-entered room codes", () => {
    expect(normalizeDropCode(" 48-29 1099 ")).toBe("482910");
    expect(isValidDropCode("482910")).toBe(true);
    expect(isValidDropCode("1234")).toBe(false);
    expect(isValidDropCode("abcdef")).toBe(false);
  });

  it("sanitizes unsafe filenames safely", () => {
    expect(sanitizeDropFilename("../../etc/passwd")).toBe("._._etc_passwd");
    expect(sanitizeDropFilename("wallpaper\u0000.png")).toBe("wallpaper.png");
    expect(sanitizeDropFilename("   ")).toBe("otaka-file");
    expect(sanitizeDropFilename("..")).toBe("otaka-file");
  });

  it("formats transfer byte counts and clamps percentages", () => {
    expect(formatDropBytes(0)).toBe("0 B");
    expect(formatDropBytes(512)).toBe("512 B");
    expect(formatDropBytes(2048)).toBe("2.0 KB");
    expect(formatDropBytes(12 * 1024 * 1024)).toBe("12 MB");
    expect(formatDropBytes(1.5 * 1024 * 1024 * 1024)).toBe("1.50 GB");
    expect(computeTransferPercent(50, 100)).toBe(50);
    expect(computeTransferPercent(250, 100)).toBe(100);
    expect(computeTransferPercent(10, 0)).toBe(0);
  });

  it("builds clean dashboard drop pairing links", () => {
    expect(buildDropShareUrl("482910", "https://otakame.vercel.app")).toBe(
      "https://otakame.vercel.app/dashboard?drop=482910",
    );
  });
});
