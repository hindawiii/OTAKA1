import { useCallback, useEffect, useMemo, useState } from "react";
import { listOtherProfiles } from "@/hooks/useChatData";
import type { TrackingItem, TrackingStatus } from "@/hooks/useUserLists";
import { getPinnedQuoteObjects, loadSavedQuoteIds } from "@/lib/anime-quotes";
import { interpolate, type I18nDictionary, type Locale } from "@/lib/i18n";
import { getProfileLearningStats, loadRoomProgress } from "@/lib/language-progress";
import {
  loadPrivacyPrefs,
  savePrivacyPrefs,
  type PrivacyPreferences,
} from "@/lib/privacy-settings";
import {
  computeProfileCompleteness,
  getDefaultTopFavorites,
  getLocalizedSocialStatusLabel,
  hydrateProfileMedia,
  loadCustomDisplayName,
  loadProfileIdentity,
  loadProfileMedia,
  loadSocialStatus,
  loadTopFavorites,
  OTK_PROFILE_SYNC_EVENT,
  saveCustomDisplayName,
  saveProfileIdentity,
  saveProfileMedia,
  saveSocialStatus,
  saveTopFavorites,
  SOCIAL_STATUS_OPTIONS,
  type ProfileIdentityDetails,
  type ProfileMediaConfig,
  type SocialStatusId,
  type TopFavoritesState,
} from "@/lib/profile-customization";
import { computeProfileProgress } from "@/lib/profile-progress";
import { getProfileShareUrl, normalizeHandleSlug } from "@/lib/public-profile";
import {
  countSocialStats,
  getRelationship,
  loadSocialGraph,
  localizeSocialMember,
  saveSocialGraph,
  SEEDED_COMMUNITY_MEMBERS,
  type SocialGraphState,
  type SocialUserProfile,
} from "@/lib/social-graph";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import type { LightboxMediaItem } from "../shared/MediaLightbox";
import {
  BEST_SCORE_KEY,
  BIO_KEY,
  buildProfileAchievements,
  buildProfileListRows,
  isDefaultBio,
  type Section,
} from "./dashboard-utils";

type UseDashboardProfileStateOptions = {
  section: Section;
  locale: Locale;
  dict: I18nDictionary;
  user: { id: string; email?: string; user_metadata?: { display_name?: string } } | null;
  trackingItems: TrackingItem[];
  onOpenLightbox: (payload: { items: LightboxMediaItem[]; initialIndex: number }) => void;
  onOpenCoverStudio: () => void;
};

export function useDashboardProfileState({
  section,
  locale,
  dict,
  user,
  trackingItems,
  onOpenLightbox,
  onOpenCoverStudio,
}: UseDashboardProfileStateOptions) {
  const dash = dict.dashboard;

  const [autoCoverSlide, setAutoCoverSlide] = useState<0 | 1>(0);
  const [copiedToken, setCopiedToken] = useState<"handle" | "link" | "title" | null>(null);
  const [privacyPrefs, setPrivacyPrefs] = useState<PrivacyPreferences>(() => loadPrivacyPrefs());

  const [profileMedia, setProfileMedia] = useState<ProfileMediaConfig>(() => loadProfileMedia());
  const avatarUrl = profileMedia.avatarUrl;
  const coverPrimary = profileMedia.coverPrimary;
  const coverSecondary = profileMedia.coverSecondary;
  const isDualCover = profileMedia.coverMode === "dual";
  const isAutoCover = profileMedia.coverMode === "auto";

  const [socialStatus, setSocialStatus] = useState<SocialStatusId>(() => loadSocialStatus());
  const [customDisplayName, setCustomDisplayName] = useState<string>(() => loadCustomDisplayName());
  const [identity, setIdentity] = useState<ProfileIdentityDetails>(() =>
    loadProfileIdentity(locale),
  );
  const [socialGraph, setSocialGraph] = useState<SocialGraphState>(() => loadSocialGraph());
  const [liveProfiles, setLiveProfiles] = useState<SocialUserProfile[]>([]);
  const [topFavorites, setTopFavorites] = useState<TopFavoritesState>(() =>
    loadTopFavorites(locale),
  );
  const [pinnedQuotes, setPinnedQuotes] = useState(() => getPinnedQuoteObjects());
  const [savedQuotesCount, setSavedQuotesCount] = useState(() => loadSavedQuoteIds().length);

  const [bio, setBio] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(BIO_KEY) ?? "";
  });

  const [bestScore, setBestScore] = useState(0);
  const [learningStats, setLearningStats] = useState(() => getProfileLearningStats());
  const [roomPracticed, setRoomPracticed] = useState(() => ({
    jp: loadRoomProgress("jp").practicedIds.length,
    en: loadRoomProgress("en").practicedIds.length,
    ar: loadRoomProgress("ar").practicedIds.length,
  }));

  useEffect(() => {
    void hydrateProfileMedia().then(setProfileMedia);
  }, []);

  useEffect(() => {
    const refreshLocalProfileData = () => {
      try {
        const saved = Number(window.localStorage.getItem(BEST_SCORE_KEY) || "0");
        setBestScore(Number.isFinite(saved) ? saved : 0);
        setLearningStats(getProfileLearningStats());
        setRoomPracticed({
          jp: loadRoomProgress("jp").practicedIds.length,
          en: loadRoomProgress("en").practicedIds.length,
          ar: loadRoomProgress("ar").practicedIds.length,
        });
        setPinnedQuotes(getPinnedQuoteObjects());
        setSavedQuotesCount(loadSavedQuoteIds().length);
        setIdentity(loadProfileIdentity(locale));
        setTopFavorites(loadTopFavorites(locale));
        setProfileMedia(loadProfileMedia());
      } catch {
        setBestScore(0);
      }
    };
    refreshLocalProfileData();
    window.addEventListener(OTK_PROFILE_SYNC_EVENT, refreshLocalProfileData);
    return () => window.removeEventListener(OTK_PROFILE_SYNC_EVENT, refreshLocalProfileData);
  }, [section, locale]);

  useEffect(() => {
    if (section !== "profile" || !isAutoCover || (!coverPrimary && !coverSecondary)) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setAutoCoverSlide((prev) => (prev === 0 ? 1 : 0));
    }, 6000);
    return () => window.clearInterval(timer);
  }, [section, isAutoCover, coverPrimary, coverSecondary]);

  useEffect(() => {
    if (!isSupabaseConfigured() || !user?.id) {
      setLiveProfiles([]);
      return;
    }
    let active = true;
    listOtherProfiles(user.id)
      .then((rows) => {
        if (!active) return;
        const palette = [
          "linear-gradient(135deg, #4ecdc4, #259e94)",
          "linear-gradient(135deg, #ff6b6b, #c0392b)",
          "linear-gradient(135deg, #a78bfa, #6d28d9)",
          "linear-gradient(135deg, #fbbf24, #d97706)",
        ];
        const mapped: SocialUserProfile[] = rows.map((r, i) => ({
          id: r.id,
          name: r.display_name || dash.profile.defaultMemberName,
          handle: `@${(r.display_name || "otaka").replace(/\s+/g, "_").toLowerCase()}`,
          title: dash.publicProfile.defaultMemberRank,
          avatar: r.avatar_url,
          color: palette[i % palette.length],
          online: Boolean(r.is_online),
          bio: dash.profile.defaultBio,
          socialStatusLabel: r.is_online
            ? dash.profile.socialStatuses.online
            : dash.presence.hidden,
          socialStatusColor: r.is_online ? "#22C55E" : "#94A3B8",
          languages: [dash.profile.defaultArabicTag, dash.square.jpKicker],
          topAnime: getDefaultTopFavorites(locale).anime,
          topCharacters: getDefaultTopFavorites(locale).characters,
          topGames: getDefaultTopFavorites(locale).games,
          friendsCount: 12,
          followersCount: 28,
          followingCount: 16,
          xp: 180,
          mutualFriends: 2,
        }));
        setLiveProfiles(mapped);
      })
      .catch(() => {
        /* ignore network errors */
      });
    return () => {
      active = false;
    };
  }, [
    user?.id,
    locale,
    dash.profile,
    dash.publicProfile.defaultMemberRank,
    dash.presence.hidden,
    dash.square.jpKicker,
  ]);

  const resolvedBio = !isDefaultBio(bio) ? bio : dash.profile.defaultBio;

  const listStats = useMemo(() => {
    const counts: Record<TrackingStatus, number> = {
      watching: 0,
      planned: 0,
      completed: 0,
      dropped: 0,
    };
    trackingItems.forEach((it) => {
      counts[it.status]++;
    });
    return counts;
  }, [trackingItems]);

  const displayName =
    customDisplayName ||
    user?.user_metadata?.display_name ||
    user?.email?.split("@")[0] ||
    dash.profile.defaultMemberName;
  const sanitizedHandleSlug = normalizeHandleSlug(displayName);
  const accountHandle = user?.email
    ? `@${normalizeHandleSlug(user.email.split("@")[0])}`
    : `@${sanitizedHandleSlug}`;
  const profileShareUrl = getProfileShareUrl(accountHandle);
  const avatarInitial = displayName.trim()[0]?.toUpperCase() || dict.common.fallbackInitial;
  const activeStatusMeta =
    SOCIAL_STATUS_OPTIONS.find((s) => s.id === socialStatus) ?? SOCIAL_STATUS_OPTIONS[0];
  const activeStatusLabel = getLocalizedSocialStatusLabel(activeStatusMeta.id, locale);

  const communityMembers = useMemo(() => {
    const seen = new Set<string>();
    const merged: SocialUserProfile[] = [];
    for (const m of [...liveProfiles, ...SEEDED_COMMUNITY_MEMBERS]) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      merged.push(localizeSocialMember(m, locale));
    }
    return merged;
  }, [liveProfiles, locale]);

  const socialStats = useMemo(
    () =>
      countSocialStats(
        socialGraph,
        communityMembers.map((m) => m.id),
      ),
    [socialGraph, communityMembers],
  );

  const handleSaveProfileMedia = useCallback((next: ProfileMediaConfig) => {
    setProfileMedia(next);
    saveProfileMedia(next);
  }, []);

  const openOwnerCoverLightbox = useCallback(
    (preferredIndex = 0) => {
      const gallery: LightboxMediaItem[] = [];
      if (coverPrimary) {
        gallery.push({
          src: coverPrimary,
          alt: interpolate(dash.profile.coverAlt, { name: displayName }),
          label:
            isDualCover || isAutoCover
              ? dash.profile.coverPrimaryLabel
              : dash.profile.coverSingleLabel,
        });
      }
      if ((isDualCover || isAutoCover) && coverSecondary) {
        gallery.push({
          src: coverSecondary,
          alt: interpolate(dash.profile.coverSecondAlt, { name: displayName }),
          label: dash.profile.coverSecondaryLabel,
        });
      }
      if (gallery.length === 0) {
        onOpenCoverStudio();
        return;
      }
      onOpenLightbox({
        items: gallery,
        initialIndex: Math.max(0, Math.min(preferredIndex, gallery.length - 1)),
      });
    },
    [
      coverPrimary,
      coverSecondary,
      dash.profile.coverAlt,
      dash.profile.coverPrimaryLabel,
      dash.profile.coverSecondAlt,
      dash.profile.coverSecondaryLabel,
      dash.profile.coverSingleLabel,
      displayName,
      isAutoCover,
      isDualCover,
      onOpenCoverStudio,
      onOpenLightbox,
    ],
  );

  const handleSaveTopFavorites = useCallback((next: TopFavoritesState) => {
    setTopFavorites(next);
    saveTopFavorites(next);
  }, []);

  const handleCopyProfileField = useCallback(
    async (token: "handle" | "link" | "title", text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedToken(token);
        window.setTimeout(() => setCopiedToken(null), 1600);
      } catch {
        /* ignore clipboard unavailability */
      }
    },
    [],
  );

  const updatePrivacyPrefs = useCallback((patch: Partial<PrivacyPreferences>) => {
    setPrivacyPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePrivacyPrefs(next);
      return next;
    });
  }, []);

  const handleSaveFullProfile = useCallback(
    (payload: {
      displayName: string;
      bio: string;
      identity: ProfileIdentityDetails;
      socialStatus: SocialStatusId;
      privacyPatch: Partial<PrivacyPreferences>;
    }) => {
      const cleanedBio = payload.bio;
      setBio(cleanedBio);
      try {
        if (cleanedBio) window.localStorage.setItem(BIO_KEY, cleanedBio);
        else window.localStorage.removeItem(BIO_KEY);
      } catch {
        /* ignore */
      }
      setCustomDisplayName(payload.displayName);
      saveCustomDisplayName(payload.displayName);
      setIdentity(payload.identity);
      saveProfileIdentity(payload.identity);
      setSocialStatus(payload.socialStatus);
      saveSocialStatus(payload.socialStatus);
      updatePrivacyPrefs(payload.privacyPatch);
    },
    [updatePrivacyPrefs],
  );

  const mutateSocialGraph = useCallback((updater: (prev: SocialGraphState) => SocialGraphState) => {
    setSocialGraph((prev) => {
      const next = updater(prev);
      saveSocialGraph(next);
      return next;
    });
  }, []);

  const handleAddFriend = useCallback(
    (targetId: string) => {
      mutateSocialGraph((prev) => ({
        ...prev,
        [targetId]: {
          friendship: "pending_sent",
          following: true,
        },
      }));
    },
    [mutateSocialGraph],
  );

  const handleCancelFriendRequest = useCallback(
    (targetId: string) => {
      mutateSocialGraph((prev) => {
        const cur = getRelationship(prev, targetId);
        return {
          ...prev,
          [targetId]: {
            friendship: "none",
            following: cur.following,
          },
        };
      });
    },
    [mutateSocialGraph],
  );

  const handleUnfriend = useCallback(
    (targetId: string, alsoUnfollow: boolean) => {
      mutateSocialGraph((prev) => {
        const cur = getRelationship(prev, targetId);
        return {
          ...prev,
          [targetId]: {
            friendship: "none",
            following: alsoUnfollow ? false : cur.following,
          },
        };
      });
    },
    [mutateSocialGraph],
  );

  const handleToggleFollow = useCallback(
    (targetId: string) => {
      mutateSocialGraph((prev) => {
        const cur = getRelationship(prev, targetId);
        return {
          ...prev,
          [targetId]: {
            ...cur,
            following: !cur.following,
          },
        };
      });
    },
    [mutateSocialGraph],
  );

  const profileCompleteness = useMemo(() => {
    const defaultFavs = getDefaultTopFavorites(locale);
    const hasCustomTopFavs = JSON.stringify(topFavorites) !== JSON.stringify(defaultFavs);
    return computeProfileCompleteness({
      hasAvatar: Boolean(avatarUrl),
      hasCover: Boolean(coverPrimary || coverSecondary),
      hasCustomBio: !isDefaultBio(bio) || Boolean(customDisplayName),
      hasPinnedQuote: pinnedQuotes.length > 0,
      hasTopFavorites: hasCustomTopFavs,
      hasTracking: trackingItems.length >= 1,
      locale,
    });
  }, [
    avatarUrl,
    bio,
    coverPrimary,
    coverSecondary,
    customDisplayName,
    locale,
    pinnedQuotes.length,
    topFavorites,
    trackingItems.length,
  ]);

  const profileAchievements = useMemo(
    () =>
      buildProfileAchievements({
        ach: dash.profile.achievements,
        hasCustomProfile: Boolean(
          avatarUrl || coverPrimary || coverSecondary || !isDefaultBio(bio),
        ),
        totalTracked: trackingItems.length,
        savedQuotesCount,
        pinnedQuotesCount: pinnedQuotes.length,
        completedCount: listStats.completed,
        bestScore,
        learningStats,
      }),
    [
      avatarUrl,
      bio,
      bestScore,
      coverPrimary,
      coverSecondary,
      dash.profile.achievements,
      learningStats,
      listStats.completed,
      pinnedQuotes.length,
      savedQuotesCount,
      trackingItems.length,
    ],
  );

  const unlockedBadgesCount = profileAchievements.filter((b) => b.unlocked).length;

  const profileProgress = computeProfileProgress({
    watchingCount: listStats.watching,
    completedCount: listStats.completed,
    bestScore,
    learningXp: learningStats.learningXp,
    practicedTotal: learningStats.practicedTotal,
    unlockedBadgesCount,
    totalBadgesCount: profileAchievements.length,
    locale,
  });

  const profileListRows = buildProfileListRows(dash.profile, listStats);

  return {
    privacyPrefs,
    updatePrivacyPrefs,
    profileMedia,
    avatarUrl,
    coverPrimary,
    coverSecondary,
    isDualCover,
    isAutoCover,
    autoCoverSlide,
    copiedToken,
    socialStatus,
    customDisplayName,
    identity,
    socialGraph,
    topFavorites,
    pinnedQuotes,
    resolvedBio,
    learningStats,
    roomPracticed,
    listStats,
    displayName,
    accountHandle,
    profileShareUrl,
    avatarInitial,
    activeStatusMeta,
    activeStatusLabel,
    communityMembers,
    socialStats,
    profileCompleteness,
    profileAchievements,
    unlockedBadgesCount,
    profileProgress,
    profileListRows,
    handleSaveProfileMedia,
    openOwnerCoverLightbox,
    handleSaveTopFavorites,
    handleCopyProfileField,
    handleSaveFullProfile,
    handleAddFriend,
    handleCancelFriendRequest,
    handleUnfriend,
    handleToggleFollow,
  };
}
