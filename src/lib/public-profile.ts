import { getPinnedQuoteObjects, loadSavedQuoteIds } from "./anime-quotes";
import type { Locale } from "./i18n/types";
import { getProfileLearningStats } from "./language-progress";
import { loadPrivacyPrefs } from "./privacy-settings";
import {
  getLocalizedSocialStatusLabel,
  loadCustomDisplayName,
  loadProfileIdentity,
  loadProfileMedia,
  loadSocialStatus,
  loadTopFavorites,
  SOCIAL_STATUS_OPTIONS,
} from "./profile-customization";
import { computeProfileProgress } from "./profile-progress";
import {
  countSocialStats,
  loadSocialGraph,
  localizeSocialMember,
  SEEDED_COMMUNITY_MEMBERS,
  type SocialUserProfile,
} from "./social-graph";

const TRACKING_STORAGE_KEY = "otaku.tracking.v1";
const BEST_SCORE_STORAGE_KEY = "otaka:games:best";
const BIO_STORAGE_KEY = "ogd:bio";
const DEFAULT_PUBLIC_BIO_AR = "عاشق للأنمي وتعلم اليابانية — أشارك في تحديات الساحة والرسوم.";
const DEFAULT_PUBLIC_BIO_EN =
  "Anime fan & Japanese learner — active in Arena challenges and sketching.";

export function normalizeHandleSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned || "otaka_member";
}

export function getProfileShareUrl(handle: string): string {
  const slug = normalizeHandleSlug(handle);
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/u/${slug}`;
  }
  return `/u/${slug}`;
}

function readLocalTrackingSummary(): {
  watching: number;
  planned: number;
  completed: number;
  total: number;
} {
  if (typeof window === "undefined") {
    return { watching: 0, planned: 0, completed: 0, total: 0 };
  }
  try {
    const raw = window.localStorage.getItem(TRACKING_STORAGE_KEY);
    if (!raw) return { watching: 0, planned: 0, completed: 0, total: 0 };
    const items = JSON.parse(raw) as Array<{ status?: string }>;
    if (!Array.isArray(items)) return { watching: 0, planned: 0, completed: 0, total: 0 };
    let watching = 0;
    let planned = 0;
    let completed = 0;
    for (const item of items) {
      if (item?.status === "watching") watching++;
      else if (item?.status === "planned") planned++;
      else if (item?.status === "completed") completed++;
    }
    return { watching, planned, completed, total: items.length };
  } catch {
    return { watching: 0, planned: 0, completed: 0, total: 0 };
  }
}

export function buildLocalOwnerPublicProfile(
  ownerMeta?: {
    email?: string | null;
    authDisplayName?: string | null;
  },
  locale: Locale = "ar",
): SocialUserProfile {
  const defaultName = locale === "en" ? "OTAKA Member" : "عضو OTAKA";
  const defaultBio = locale === "en" ? DEFAULT_PUBLIC_BIO_EN : DEFAULT_PUBLIC_BIO_AR;
  const customName = loadCustomDisplayName();
  const displayName =
    customName || ownerMeta?.authDisplayName || ownerMeta?.email?.split("@")[0] || defaultName;

  const handleSlug = ownerMeta?.email
    ? normalizeHandleSlug(ownerMeta.email.split("@")[0])
    : normalizeHandleSlug(displayName);
  const accountHandle = `@${handleSlug}`;

  const identity = loadProfileIdentity(locale);
  const media = loadProfileMedia();
  const privacy = loadPrivacyPrefs();
  const socialStatusId = loadSocialStatus();
  const statusMeta =
    SOCIAL_STATUS_OPTIONS.find((s) => s.id === socialStatusId) ?? SOCIAL_STATUS_OPTIONS[0];
  const topFavs = loadTopFavorites(locale);
  const pinnedQuotes = getPinnedQuoteObjects();
  const savedQuotesCount = loadSavedQuoteIds().length;
  const socialGraph = loadSocialGraph();
  const socialStats = countSocialStats(socialGraph);
  const listStats = readLocalTrackingSummary();
  const learningStats = getProfileLearningStats();

  let bestScore = 0;
  let bio = defaultBio;
  if (typeof window !== "undefined") {
    const rawScore = Number(window.localStorage.getItem(BEST_SCORE_STORAGE_KEY) || "0");
    bestScore = Number.isFinite(rawScore) ? rawScore : 0;
    const savedBio = window.localStorage.getItem(BIO_STORAGE_KEY);
    if (savedBio && savedBio !== DEFAULT_PUBLIC_BIO_AR && savedBio !== DEFAULT_PUBLIC_BIO_EN) {
      bio = savedBio;
    }
  }

  const hasCustomProfile = Boolean(
    media.avatarUrl || media.coverPrimary || media.coverSecondary || bio !== defaultBio,
  );
  const unlockedBadgesCount = [
    hasCustomProfile,
    listStats.total >= 1,
    savedQuotesCount >= 1 || pinnedQuotes.length > 0,
    listStats.completed >= 3,
    bestScore >= 100,
    learningStats.practicedTotal >= 15 || learningStats.learningXp >= 60,
    bestScore >= 300 && listStats.completed >= 2,
    listStats.total >= 6,
  ].filter(Boolean).length;

  const progress = computeProfileProgress({
    watchingCount: listStats.watching,
    completedCount: listStats.completed,
    bestScore,
    learningXp: learningStats.learningXp,
    practicedTotal: learningStats.practicedTotal,
    unlockedBadgesCount,
    totalBadgesCount: 8,
    locale,
  });

  return {
    id: "self",
    name: displayName,
    handle: accountHandle,
    title: identity.title,
    avatar: media.avatarUrl,
    avatarFocal: media.avatarFocal,
    color: "linear-gradient(135deg, #4ecdc4, #259e94)",
    online: privacy.showOnlineStatus,
    bio,
    interests: identity.interests,
    city: identity.city,
    rankTitle: progress.rankTitle,
    socialStatusLabel: getLocalizedSocialStatusLabel(statusMeta.id, locale),
    socialStatusColor: statusMeta.color,
    languages: identity.languages
      .split("·")
      .map((s) => s.trim())
      .filter(Boolean),
    topAnime: topFavs.anime,
    topCharacters: topFavs.characters,
    friendsCount: socialStats.friends,
    followersCount: socialStats.followers,
    followingCount: socialStats.following,
    xp: progress.totalXp,
    mutualFriends: 0,
    coverPrimary: media.coverPrimary,
    coverPrimaryFocal: media.coverPrimaryFocal,
    coverSecondary: media.coverSecondary,
    coverSecondaryFocal: media.coverSecondaryFocal,
    coverMode: media.coverMode,
    privacy: {
      locationPresenceVisibility: privacy.locationPresenceVisibility,
      profilePhotosVisibility: privacy.profilePhotosVisibility,
      showOnlineStatus: privacy.showOnlineStatus,
      allowMessagesFrom: privacy.allowMessagesFrom,
    },
    pinnedQuotes,
    badgesSummary: {
      unlocked: unlockedBadgesCount,
      total: 8,
    },
    listSummary: {
      watching: listStats.watching,
      planned: listStats.planned,
      completed: listStats.completed,
    },
  };
}

export function resolvePublicProfileByHandle(
  handleParam: string,
  ownerMeta?: {
    email?: string | null;
    authDisplayName?: string | null;
  },
  locale: Locale = "ar",
): { profile: SocialUserProfile; isOwner: boolean } | null {
  const targetSlug = normalizeHandleSlug(decodeURIComponent(handleParam));
  const ownerProfile = buildLocalOwnerPublicProfile(ownerMeta, locale);
  const ownerSlug = normalizeHandleSlug(ownerProfile.handle);

  if (targetSlug === ownerSlug || targetSlug === "me" || targetSlug === "otaka_member") {
    return { profile: ownerProfile, isOwner: true };
  }

  const seededMatch = SEEDED_COMMUNITY_MEMBERS.find(
    (member) =>
      normalizeHandleSlug(member.handle) === targetSlug || member.id.toLowerCase() === targetSlug,
  );
  if (seededMatch) {
    return { profile: localizeSocialMember(seededMatch, locale), isOwner: false };
  }

  return null;
}
