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
  title: string;
};

const RANK_TIERS: RankTier[] = [
  { floor: 0, title: "عضو جديد" },
  { floor: 80, title: "متابع صاعد" },
  { floor: 250, title: "مستكشف متميز" },
  { floor: 600, title: "سينسي أوتاكو" },
  { floor: 1000, title: "أسطورة OTAKA" },
];

export function computeProfileProgress(params: {
  watchingCount: number;
  completedCount: number;
  bestScore: number;
  learningXp: number;
  practicedTotal: number;
  unlockedBadgesCount: number;
  totalBadgesCount: number;
}): ProfileProgressSummary {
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
          4,
          Math.round(((totalXp - prevRankFloor) / (nextRankTarget - prevRankFloor)) * 100),
        ),
      );

  const axes: ProfileRankAxis[] = [
    {
      id: "anime",
      label: "قوائم الأنمي",
      xpEarned: animeXp,
      summary: `${params.completedCount} مكتمل · ${params.watchingCount} متابعة`,
    },
    {
      id: "games",
      label: "ساحة الألعاب",
      xpEarned: arenaXp,
      summary: `أفضل نتيجة ${params.bestScore}`,
    },
    {
      id: "room",
      label: "إتقان اللغات",
      xpEarned: languageXp,
      summary: `${params.practicedTotal} تمرين منجز`,
    },
    {
      id: "badges",
      label: "الأوسمة",
      xpEarned: badgesXp,
      summary: `${params.unlockedBadgesCount}/${params.totalBadgesCount} مكتسب`,
    },
  ];

  let nextAction: ProfileProgressSummary["nextAction"];
  if (params.watchingCount + params.completedCount === 0) {
    nextAction = {
      label: "أضف أول أنمي لقائمتك (+20 XP)",
      target: "anime",
    };
  } else if (params.bestScore < 100) {
    nextAction = {
      label: "العب جولة في الساحة لرفع نقاط التحدي",
      target: "games",
    };
  } else if (params.practicedTotal < 15 && params.learningXp < 60) {
    nextAction = {
      label: "أكمل تمريناً في غرفة اليابانية لزيادة نقاط اللغة",
      target: "room",
    };
  } else if (params.unlockedBadgesCount < params.totalBadgesCount) {
    nextAction = {
      label: `استعرض ${params.totalBadgesCount - params.unlockedBadgesCount} أوسمة متبقية (+35 XP لكل وسام)`,
      target: "badges",
    };
  } else {
    nextAction = {
      label: "أكمل عملاً إضافياً في قائمتك (+45 XP)",
      target: "anime",
    };
  }

  return {
    totalXp,
    rankTitle: currentTier.title,
    nextRankTitle: nextTier ? nextTier.title : null,
    prevRankFloor,
    nextRankTarget,
    xpRemaining,
    progressPct,
    isMaxTier,
    axes,
    nextAction,
  };
}
