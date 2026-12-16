import type { Locale } from "./i18n/types";

export type RankAxisTarget = "anime" | "games" | "room" | "badges";

export type ProfileRankAxis = {
  id: RankAxisTarget;
  label: string;
  xpEarned: number;
  summary: string;
};

export type ProfileProgressSummary = {
  totalXp: number;
  rankTitle: string;
  nextRankTitle: string | null;
  prevRankFloor: number;
  nextRankTarget: number;
  xpRemaining: number;
  progressPct: number;
  isMaxTier: boolean;
  axes: ProfileRankAxis[];
  nextAction: {
    label: string;
    target: RankAxisTarget;
  };
};

type RankTier = {
  floor: number;
  titleAr: string;
  titleEn: string;
};

const RANK_TIERS: RankTier[] = [
  { floor: 0, titleAr: "عضو جديد", titleEn: "Newcomer" },
  { floor: 80, titleAr: "متابع صاعد", titleEn: "Rising Watcher" },
  { floor: 250, titleAr: "مستكشف متميز", titleEn: "Elite Explorer" },
  { floor: 600, titleAr: "سينسي أوتاكو", titleEn: "Otaku Sensei" },
  { floor: 1000, titleAr: "أسطورة OTAKA", titleEn: "OTAKA Legend" },
];

export function computeProfileProgress(params: {
  watchingCount: number;
  completedCount: number;
  bestScore: number;
  learningXp: number;
  practicedTotal: number;
  unlockedBadgesCount: number;
  totalBadgesCount: number;
  locale?: Locale;
}): ProfileProgressSummary {
  const isEn = params.locale === "en";
  const animeXp = params.completedCount * 45 + params.watchingCount * 20;
  const arenaXp = Math.max(0, Math.round(params.bestScore));
  const languageXp = Math.max(0, Math.round(params.learningXp));
  const badgesXp = Math.max(0, params.unlockedBadgesCount * 35);

  const totalXp = animeXp + arenaXp + languageXp + badgesXp;

  let currentIdx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (totalXp >= RANK_TIERS[i].floor) currentIdx = i;
  }

  const currentTier = RANK_TIERS[currentIdx];
  const nextTier = RANK_TIERS[currentIdx + 1] ?? null;
  const isMaxTier = !nextTier;
  const prevRankFloor = currentTier.floor;
  const nextRankTarget = nextTier ? nextTier.floor : currentTier.floor;
  const xpRemaining = nextTier ? Math.max(0, nextTier.floor - totalXp) : 0;

  const progressPct = isMaxTier
    ? 100
    : Math.min(
        100,
        Math.max(
          0,
          Math.round(((totalXp - prevRankFloor) / (nextRankTarget - prevRankFloor)) * 100),
        ),
      );

  const axes: ProfileRankAxis[] = [
    {
      id: "anime",
      label: isEn ? "Anime Lists" : "قوائم الأنمي",
      xpEarned: animeXp,
      summary: isEn
        ? `${params.completedCount} completed · ${params.watchingCount} watching`
        : `${params.completedCount} مكتمل · ${params.watchingCount} متابعة`,
    },
    {
      id: "games",
      label: isEn ? "Games Arena" : "ساحة الألعاب",
      xpEarned: arenaXp,
      summary: isEn ? `Best score ${params.bestScore}` : `أفضل نتيجة ${params.bestScore}`,
    },
    {
      id: "room",
      label: isEn ? "Language Mastery" : "إتقان اللغات",
      xpEarned: languageXp,
      summary: isEn
        ? `${params.practicedTotal} drills completed`
        : `${params.practicedTotal} تمرين منجز`,
    },
    {
      id: "badges",
      label: isEn ? "Badges" : "الأوسمة",
      xpEarned: badgesXp,
      summary: isEn
        ? `${params.unlockedBadgesCount}/${params.totalBadgesCount} unlocked`
        : `${params.unlockedBadgesCount}/${params.totalBadgesCount} مكتسب`,
    },
  ];

  let nextAction: ProfileProgressSummary["nextAction"];
  if (params.watchingCount + params.completedCount === 0) {
    nextAction = {
      label: isEn ? "Add your first anime to your list (+20 XP)" : "أضف أول أنمي لقائمتك (+20 XP)",
      target: "anime",
    };
  } else if (params.bestScore < 100) {
    nextAction = {
      label: isEn
        ? "Play an Arena round to boost challenge score"
        : "العب جولة في الساحة لرفع نقاط التحدي",
      target: "games",
    };
  } else if (params.practicedTotal < 15 && params.learningXp < 60) {
    nextAction = {
      label: isEn
        ? "Complete a drill in the Japanese room for Language XP"
        : "أكمل تمريناً في غرفة اليابانية لزيادة نقاط اللغة",
      target: "room",
    };
  } else if (params.unlockedBadgesCount < params.totalBadgesCount) {
    const remaining = params.totalBadgesCount - params.unlockedBadgesCount;
    nextAction = {
      label: isEn
        ? `Explore ${remaining} remaining badges (+35 XP each)`
        : `استعرض ${remaining} أوسمة متبقية (+35 XP لكل وسام)`,
      target: "badges",
    };
  } else {
    nextAction = {
      label: isEn
        ? "Complete another title on your list (+45 XP)"
        : "أكمل عملاً إضافياً في قائمتك (+45 XP)",
      target: "anime",
    };
  }

  return {
    totalXp,
    rankTitle: isEn ? currentTier.titleEn : currentTier.titleAr,
    nextRankTitle: nextTier ? (isEn ? nextTier.titleEn : nextTier.titleAr) : null,
    prevRankFloor,
    nextRankTarget,
    xpRemaining,
    progressPct,
    isMaxTier,
    axes,
    nextAction,
  };
}
