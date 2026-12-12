import type { DetailedAnimeQuote } from "./anime-quotes";
import { DETAILED_ANIME_QUOTES } from "./anime-quotes";
import type { AudienceScope, ProfileVisibility } from "./privacy-settings";

export type FriendshipStatus = "none" | "pending_sent" | "friends";

export type SocialUserPrivacy = {
  locationPresenceVisibility: ProfileVisibility;
  profilePhotosVisibility?: ProfileVisibility;
  showOnlineStatus?: boolean;
  allowMessagesFrom?: AudienceScope;
};

export type SocialUserProfile = {
  id: string;
  name: string;
  handle: string;
  title: string;
  avatar?: string | null;
  color: string;
  online: boolean;
  bio: string;
  socialStatusLabel: string;
  socialStatusColor: string;
  languages: string[];
  topAnime: string[];
  topCharacters: string[];
  friendsCount: number;
  followersCount: number;
  followingCount: number;
  xp: number;
  mutualFriends: number;
  coverPrimary?: string;
  coverSecondary?: string;
  coverMode?: "single" | "dual" | "auto";
  interests?: string;
  city?: string;
  rankTitle?: string;
  privacy?: SocialUserPrivacy;
  pinnedQuotes?: DetailedAnimeQuote[];
  badgesSummary?: { unlocked: number; total: number };
  listSummary?: { watching: number; planned: number; completed: number };
};

export type RelationshipRecord = {
  friendship: FriendshipStatus;
  following: boolean;
};

export type SocialGraphState = Record<string, RelationshipRecord>;

const SOCIAL_GRAPH_KEY = "ogd:social-graph:v1";

export const SEEDED_COMMUNITY_MEMBERS: SocialUserProfile[] = [
  {
    id: "c1",
    name: "يوكي سان",
    handle: "@yuki_kanji",
    title: "مرشدة اليابانية والكانجي",
    rankTitle: "سينسي أوتاكو",
    color: "linear-gradient(135deg, #4ecdc4, #259e94)",
    online: true,
    bio: "أساعد الأعضاء على إتقان الهيراغانا والكانجي عبر مشاهد الأنمي اليومية.",
    socialStatusLabel: "متصل الآن",
    socialStatusColor: "#22C55E",
    languages: ["اليابانية N3", "العربية", "الإنجليزية"],
    interests: "الأنمي، الكانجي، الروايات المرئية",
    city: "الرياض · نادي اليابانية",
    topAnime: ["Frieren", "Steins;Gate", "Attack on Titan", "Violet Evergarden"],
    topCharacters: ["فرييرين", "إدوارد إلريك", "كاكاشي هاتاكي", "روي موستانغ"],
    friendsCount: 28,
    followersCount: 142,
    followingCount: 36,
    xp: 640,
    mutualFriends: 6,
    privacy: {
      locationPresenceVisibility: "public",
      showOnlineStatus: true,
      allowMessagesFrom: "everyone",
    },
    pinnedQuotes: [DETAILED_ANIME_QUOTES[2], DETAILED_ANIME_QUOTES[10]],
    badgesSummary: { unlocked: 6, total: 8 },
    listSummary: { watching: 4, planned: 11, completed: 24 },
  },
  {
    id: "c2",
    name: "غوغن هايم",
    handle: "@gugen_manga",
    title: "محلل مانجا ون بيس",
    rankTitle: "مستكشف متميز",
    color: "linear-gradient(135deg, #ff6b6b, #c0392b)",
    online: true,
    bio: "مناقشات الفصول الأسبوعية وبناء نظريات الآركات الكبرى.",
    socialStatusLabel: "أشاهد أنمي",
    socialStatusColor: "#4ECDC4",
    languages: ["العربية", "الإنجليزية C1", "اليابانية N5"],
    interests: "تحليل المانجا، النظريات، الشونين",
    city: "جدة · مجلس المانجا",
    topAnime: ["One Piece", "Hunter x Hunter", "Vinland Saga"],
    topCharacters: ["مونكي دي لوفي", "زورو", "غون فريكس", "L"],
    friendsCount: 19,
    followersCount: 89,
    followingCount: 24,
    xp: 485,
    mutualFriends: 5,
    privacy: {
      locationPresenceVisibility: "friends",
      showOnlineStatus: true,
      allowMessagesFrom: "everyone",
    },
    pinnedQuotes: [DETAILED_ANIME_QUOTES[4], DETAILED_ANIME_QUOTES[5]],
    badgesSummary: { unlocked: 5, total: 8 },
    listSummary: { watching: 3, planned: 8, completed: 19 },
  },
  {
    id: "c4",
    name: "ليلى أوتاكو",
    handle: "@layla_sketch",
    title: "رسامة شخصيات أنمي",
    rankTitle: "مستكشف متميز",
    color: "linear-gradient(135deg, #a78bfa, #6d28d9)",
    online: false,
    bio: "أشارك رسوماتي الأسبوعية في غرفة الرسم وتحديات الألوان.",
    socialStatusLabel: "أدرس اليابانية",
    socialStatusColor: "#A78BFA",
    languages: ["العربية", "اليابانية N4"],
    interests: "الرسم الرقمي، التظليل، الأنمي الكلاسيكي",
    city: "القاهرة · استوديو الرسم",
    topAnime: ["Demon Slayer", "Jujutsu Kaisen", "Violet Evergarden"],
    topCharacters: ["تانجيرو كامادو", "غوجو ساتورو", "ليفاي أكرمان"],
    friendsCount: 15,
    followersCount: 74,
    followingCount: 41,
    xp: 390,
    mutualFriends: 4,
    privacy: {
      locationPresenceVisibility: "friends",
      showOnlineStatus: false,
      allowMessagesFrom: "friends",
    },
    pinnedQuotes: [DETAILED_ANIME_QUOTES[7]],
    badgesSummary: { unlocked: 4, total: 8 },
    listSummary: { watching: 2, planned: 6, completed: 12 },
  },
  {
    id: "c5",
    name: "تومو تشان",
    handle: "@tomo_arena",
    title: "متصدر الساحة اللغوية",
    rankTitle: "مستكشف متميز",
    color: "linear-gradient(135deg, #fbbf24, #d97706)",
    online: true,
    bio: "أجمع بين ألعاب التحدي السريعة وتعلم مفردات الشونين.",
    socialStatusLabel: "في تحدّي الساحة",
    socialStatusColor: "#FBBF24",
    languages: ["اليابانية N4", "الإنجليزية B2", "العربية"],
    interests: "تحديات الساحة، الشونين، الموسيقى اليابانية",
    city: "دبي · ساحة التحديات",
    topAnime: ["Naruto Shippuden", "Fullmetal Alchemist", "Death Note"],
    topCharacters: ["إيتاتشي أوتشيها", "L", "روي موستانغ"],
    friendsCount: 22,
    followersCount: 118,
    followingCount: 30,
    xp: 530,
    mutualFriends: 3,
    privacy: {
      locationPresenceVisibility: "public",
      showOnlineStatus: true,
      allowMessagesFrom: "everyone",
    },
    pinnedQuotes: [DETAILED_ANIME_QUOTES[0], DETAILED_ANIME_QUOTES[11]],
    badgesSummary: { unlocked: 5, total: 8 },
    listSummary: { watching: 5, planned: 7, completed: 16 },
  },
];

const DEFAULT_GRAPH: SocialGraphState = {
  c1: { friendship: "friends", following: true },
  c2: { friendship: "friends", following: true },
  c4: { friendship: "none", following: false },
  c5: { friendship: "none", following: true },
};

export function loadSocialGraph(): SocialGraphState {
  if (typeof window === "undefined") return DEFAULT_GRAPH;
  try {
    const raw = window.localStorage.getItem(SOCIAL_GRAPH_KEY);
    if (!raw) return DEFAULT_GRAPH;
    const parsed = JSON.parse(raw) as SocialGraphState;
    return { ...DEFAULT_GRAPH, ...parsed };
  } catch {
    return DEFAULT_GRAPH;
  }
}

export function saveSocialGraph(next: SocialGraphState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOCIAL_GRAPH_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage limits */
  }
}

export function getRelationship(graph: SocialGraphState, userId: string): RelationshipRecord {
  return graph[userId] ?? { friendship: "none", following: false };
}

export function countSocialStats(graph: SocialGraphState) {
  const entries = Object.values(graph);
  const friends = entries.filter((r) => r.friendship === "friends").length;
  const following = entries.filter((r) => r.following).length;
  const followers = Math.max(friends + 3, 5);
  return { friends, following, followers };
}
