import {
  Award,
  Bookmark,
  CheckCircle2,
  Landmark,
  Languages,
  Medal,
  MessageSquare,
  PauseCircle,
  Play,
  Tv,
  User,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { TrackingStatus } from "@/hooks/useUserLists";
import { interpolate, type DashboardI18n } from "@/lib/i18n";
import {
  parseProfileTags,
  type MediaFocalCrop,
  type ProfileIdentityDetails,
} from "@/lib/profile-customization";
import type { PrivacyPreferences } from "@/lib/privacy-settings";
import type { SocialUserProfile } from "@/lib/social-graph";
import type { DetailedAnimeQuote } from "@/lib/anime-quotes";
import type { AppSectionId } from "../shared/AppShellNav";

export type ProfileLearningStats = {
  practicedTotal: number;
  learningXp: number;
};

export type Section = AppSectionId;

export const SECTION_KEY = "ogd:section:v2";
export const BIO_KEY = "ogd:bio";
export const PREF_TOASTS_KEY = "ogd:pref:smart-toasts";
export const PREF_SOUND_KEY = "ogd:pref:sound";
export const CHAT_FLAGS_KEY = "ogd:chatflags";
export const BEST_SCORE_KEY = "otaka:games:best";
export const DEFAULT_BIO = "عاشق للأنمي وتعلم اليابانية — أشارك في تحديات الساحة والرسوم.";
export const DEFAULT_BIO_EN =
  "Anime fan & Japanese learner — active in Arena challenges and sketching.";

export function isDefaultBio(bio: string | null | undefined): boolean {
  return !bio || bio === DEFAULT_BIO || bio === DEFAULT_BIO_EN;
}

export function readBoolPref(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  const v = window.localStorage.getItem(key);
  if (v === null) return fallback;
  return v !== "false";
}

export type ProfileAchievementItem = {
  id: string;
  Icon: LucideIcon;
  title: string;
  tier: "common" | "rare" | "legendary";
  unlocked: boolean;
  hint: string;
};

export type ProfileListRowItem = {
  status: TrackingStatus;
  title: string;
  count: number;
  bg: string;
  Icon: typeof Play;
};

export function buildProfileAchievements({
  ach,
  hasCustomProfile,
  totalTracked,
  savedQuotesCount,
  pinnedQuotesCount,
  completedCount,
  bestScore,
  learningStats,
}: {
  ach: DashboardI18n["profile"]["achievements"];
  hasCustomProfile: boolean;
  totalTracked: number;
  savedQuotesCount: number;
  pinnedQuotesCount: number;
  completedCount: number;
  bestScore: number;
  learningStats: ProfileLearningStats;
}): ProfileAchievementItem[] {
  return [
    {
      id: "b-identity",
      Icon: User,
      title: ach.identity.title,
      tier: "common",
      unlocked: hasCustomProfile,
      hint: ach.identity.hint,
    },
    {
      id: "b-watcher",
      Icon: Tv,
      title: ach.watcher.title,
      tier: "common",
      unlocked: totalTracked >= 1,
      hint: ach.watcher.hint,
    },
    {
      id: "b-quoter",
      Icon: MessageSquare,
      title: ach.quoter.title,
      tier: "common",
      unlocked: savedQuotesCount >= 1 || pinnedQuotesCount > 0,
      hint: ach.quoter.hint,
    },
    {
      id: "b-critic",
      Icon: Medal,
      title: ach.critic.title,
      tier: "rare",
      unlocked: completedCount >= 3,
      hint: interpolate(ach.critic.hint, { count: completedCount }),
    },
    {
      id: "b-challenger",
      Icon: Zap,
      title: ach.challenger.title,
      tier: "rare",
      unlocked: bestScore >= 100,
      hint: interpolate(ach.challenger.hint, { count: Math.min(bestScore, 100) }),
    },
    {
      id: "b-linguist",
      Icon: Languages,
      title: ach.linguist.title,
      tier: "rare",
      unlocked: learningStats.practicedTotal >= 15 || learningStats.learningXp >= 60,
      hint: interpolate(ach.linguist.hint, {
        count: Math.min(learningStats.practicedTotal, 15),
      }),
    },
    {
      id: "b-sensei",
      Icon: Landmark,
      title: ach.sensei.title,
      tier: "legendary",
      unlocked: bestScore >= 300 && completedCount >= 2,
      hint: ach.sensei.hint,
    },
    {
      id: "b-collector",
      Icon: Award,
      title: ach.collector.title,
      tier: "legendary",
      unlocked: totalTracked >= 6,
      hint: interpolate(ach.collector.hint, { count: Math.min(totalTracked, 6) }),
    },
  ];
}

export function buildProfileListRows(
  profileStrings: DashboardI18n["profile"],
  listStats: Record<TrackingStatus, number>,
): ProfileListRowItem[] {
  return [
    {
      status: "watching",
      title: profileStrings.listWatching,
      count: listStats.watching,
      bg: "linear-gradient(135deg, #3498DB, #2980B9)",
      Icon: Play,
    },
    {
      status: "planned",
      title: profileStrings.listPlanned,
      count: listStats.planned,
      bg: "linear-gradient(135deg, #9B59B6, #8E44AD)",
      Icon: Bookmark,
    },
    {
      status: "completed",
      title: profileStrings.listCompleted,
      count: listStats.completed,
      bg: "linear-gradient(135deg, #27AE60, #2ECC71)",
      Icon: CheckCircle2,
    },
    {
      status: "dropped",
      title: profileStrings.listDropped,
      count: listStats.dropped,
      bg: "linear-gradient(135deg, #64748B, #475569)",
      Icon: PauseCircle,
    },
  ];
}

export function buildSelfPreviewProfile({
  displayName,
  accountHandle,
  identity,
  avatarUrl,
  avatarFocal,
  privacyPrefs,
  resolvedBio,
  otakuRankTitle,
  activeStatusLabel,
  activeStatusColor,
  topAnime,
  topCharacters,
  topGames,
  socialStats,
  profileXp,
  coverPrimary,
  coverPrimaryFocal,
  coverSecondary,
  coverSecondaryFocal,
  isAutoCover,
  isDualCover,
  pinnedQuotes,
  unlockedBadgesCount,
  totalBadgesCount,
  listStats,
}: {
  displayName: string;
  accountHandle: string;
  identity: ProfileIdentityDetails;
  avatarUrl: string | null;
  avatarFocal?: MediaFocalCrop;
  privacyPrefs: PrivacyPreferences;
  resolvedBio: string;
  otakuRankTitle: string;
  activeStatusLabel: string;
  activeStatusColor: string;
  topAnime: string[];
  topCharacters: string[];
  topGames: string[];
  socialStats: { friends: number; followers: number; following: number };
  profileXp: number;
  coverPrimary: string | null;
  coverPrimaryFocal?: MediaFocalCrop;
  coverSecondary: string | null;
  coverSecondaryFocal?: MediaFocalCrop;
  isAutoCover: boolean;
  isDualCover: boolean;
  pinnedQuotes: DetailedAnimeQuote[];
  unlockedBadgesCount: number;
  totalBadgesCount: number;
  listStats: Record<TrackingStatus, number>;
}): SocialUserProfile {
  return {
    id: "self",
    name: displayName,
    handle: accountHandle,
    title: identity.title,
    avatar: avatarUrl,
    avatarFocal,
    color: "linear-gradient(135deg, #4ecdc4, #259e94)",
    online: privacyPrefs.showOnlineStatus,
    bio: resolvedBio,
    interests: identity.interests,
    city: identity.city,
    rankTitle: otakuRankTitle,
    socialStatusLabel: activeStatusLabel,
    socialStatusColor: activeStatusColor,
    languages: parseProfileTags(identity.languages),
    topAnime,
    topCharacters,
    topGames,
    friendsCount: socialStats.friends,
    followersCount: socialStats.followers,
    followingCount: socialStats.following,
    xp: profileXp,
    mutualFriends: 0,
    coverPrimary: coverPrimary ?? undefined,
    coverPrimaryFocal,
    coverSecondary: coverSecondary ?? undefined,
    coverSecondaryFocal,
    coverMode: isAutoCover ? "auto" : isDualCover ? "dual" : "single",
    privacy: {
      locationPresenceVisibility: privacyPrefs.locationPresenceVisibility,
      profilePhotosVisibility: privacyPrefs.profilePhotosVisibility,
      showOnlineStatus: privacyPrefs.showOnlineStatus,
      allowMessagesFrom: privacyPrefs.allowMessagesFrom,
    },
    pinnedQuotes,
    badgesSummary: {
      unlocked: unlockedBadgesCount,
      total: totalBadgesCount,
    },
    listSummary: {
      watching: listStats.watching,
      planned: listStats.planned,
      completed: listStats.completed,
    },
  };
}
