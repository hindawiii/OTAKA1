import { describe, expect, test } from "bun:test";
import {
  DEFAULT_MEDIA_FOCAL,
  getMediaCropStyle,
  isDefaultMediaFocal,
  normalizeMediaFocal,
} from "./profile-customization.ts";
import { computeProfileProgress } from "./profile-progress.ts";
import { normalizeHandleSlug, resolvePublicProfileByHandle } from "./public-profile.ts";

describe("profile progression and public handle resolution", () => {
  test("computes multi-axis XP, rank tiers, and next-step guidance accurately", () => {
    const starter = computeProfileProgress({
      watchingCount: 0,
      completedCount: 0,
      bestScore: 0,
      learningXp: 0,
      practicedTotal: 0,
      unlockedBadgesCount: 0,
      totalBadgesCount: 8,
    });
    expect(starter.totalXp).toBe(0);
    expect(starter.rankTitle).toBe("عضو جديد");
    expect(starter.nextRankTitle).toBe("متابع صاعد");
    expect(starter.nextRankTarget).toBe(80);
    expect(starter.progressPct).toBe(0);
    expect(starter.nextAction.target).toBe("anime");

    const risingFloor = computeProfileProgress({
      watchingCount: 4,
      completedCount: 0,
      bestScore: 0,
      learningXp: 0,
      practicedTotal: 0,
      unlockedBadgesCount: 0,
      totalBadgesCount: 8,
    });
    expect(risingFloor.totalXp).toBe(80);
    expect(risingFloor.rankTitle).toBe("متابع صاعد");
    expect(risingFloor.progressPct).toBe(0);

    const mid = computeProfileProgress({
      watchingCount: 2,
      completedCount: 3,
      bestScore: 150,
      learningXp: 80,
      practicedTotal: 20,
      unlockedBadgesCount: 5,
      totalBadgesCount: 8,
    });
    // 3*45 + 2*20 + 150 + 80 + 5*35 = 135 + 40 + 150 + 80 + 175 = 580
    expect(mid.totalXp).toBe(580);
    expect(mid.rankTitle).toBe("مستكشف متميز");
    expect(mid.nextRankTitle).toBe("سينسي أوتاكو");
    expect(mid.xpRemaining).toBe(20);
    expect(mid.progressPct).toBe(94);
    expect(mid.axes).toHaveLength(4);
  });

  test("normalizes handles and resolves seeded members, owner handle, and unknown handles", () => {
    expect(normalizeHandleSlug("@Yuki_Kanji")).toBe("yuki_kanji");
    const yuki = resolvePublicProfileByHandle("yuki_kanji");
    expect(yuki).not.toBeNull();
    expect(yuki?.isOwner).toBe(false);
    expect(yuki?.profile.id).toBe("c1");

    const owner = resolvePublicProfileByHandle("otaka_member");
    expect(owner).not.toBeNull();
    expect(owner?.isOwner).toBe(true);

    const missing = resolvePublicProfileByHandle("nonexistent_otaka_user_999");
    expect(missing).toBeNull();
  });

  test("normalizes focal crop coordinates, clamps bounds, and computes safe CSS transform styles", () => {
    expect(normalizeMediaFocal(undefined)).toEqual(DEFAULT_MEDIA_FOCAL);
    expect(isDefaultMediaFocal({ x: 50, y: 50, zoom: 1 })).toBe(true);

    const clamped = normalizeMediaFocal({ x: 142, y: -12, zoom: 4.5 });
    expect(clamped).toEqual({ x: 100, y: 0, zoom: 2.6 });
    expect(isDefaultMediaFocal(clamped)).toBe(false);

    const defaultStyle = getMediaCropStyle(DEFAULT_MEDIA_FOCAL);
    expect(defaultStyle.objectPosition).toBe("50% 50%");
    expect(defaultStyle.transformOrigin).toBe("50% 50%");
    expect(defaultStyle.transform).toBeUndefined();

    const zoomedStyle = getMediaCropStyle({ x: 24.5, y: 78, zoom: 1.65 });
    expect(zoomedStyle.objectPosition).toBe("24.5% 78%");
    expect(zoomedStyle.transformOrigin).toBe("24.5% 78%");
    expect(zoomedStyle.transform).toBe("scale(1.65)");
  });

  test("localizes mixed/edited identity tags bidirectionally and exposes bilingual games & quote categories", async () => {
    const { getDefaultTopFavorites, localizeIdentityTagsValue, POPULAR_GAME_PRESETS } =
      await import("./profile-customization.ts");
    const { getLocalizedQuoteCategories } = await import("./anime-quotes.ts");

    expect(getDefaultTopFavorites("ar").games.length).toBeGreaterThanOrEqual(3);
    expect(POPULAR_GAME_PRESETS.length).toBeGreaterThanOrEqual(6);

    const editedAr = "صائد الكانجي · متابع أنمي · Custom Tag";
    expect(localizeIdentityTagsValue(editedAr, "en")).toBe(
      "Kanji Hunter · Anime Watcher · Custom Tag",
    );
    expect(localizeIdentityTagsValue("Kanji Hunter · Japanese N5 · Riyadh", "ar")).toBe(
      "صائد الكانجي · اليابانية N5 · الرياض",
    );

    const enCats = getLocalizedQuoteCategories("en");
    expect(enCats[0]).toEqual({ id: "all", label: "All" });
    expect(enCats.some((c) => c.label === "Philosophy")).toBe(true);
  });
});
