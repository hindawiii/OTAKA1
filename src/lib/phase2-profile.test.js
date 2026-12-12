import { describe, expect, test } from "bun:test";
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
    expect(starter.nextAction.target).toBe("anime");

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
});
