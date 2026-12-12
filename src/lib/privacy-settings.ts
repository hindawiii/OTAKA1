export type ProfileVisibility = "public" | "friends" | "hidden";
export type AudienceScope = "everyone" | "friends";

export type PrivacyPreferences = {
  locationPresenceVisibility: ProfileVisibility;
  profilePhotosVisibility: ProfileVisibility;
  showOnlineStatus: boolean;
  readReceipts: boolean;
  allowMessagesFrom: AudienceScope;
  allowGroupInvitesFrom: AudienceScope;
};

const LEGACY_VISIBILITY_KEY = "ogd:privacy";
const PRIVACY_PREFS_KEY = "ogd:privacy:prefs:v2";

export const DEFAULT_PRIVACY_PREFS: PrivacyPreferences = {
  locationPresenceVisibility: "friends",
  profilePhotosVisibility: "public",
  showOnlineStatus: true,
  readReceipts: true,
  allowMessagesFrom: "everyone",
  allowGroupInvitesFrom: "everyone",
};

export function loadPrivacyPrefs(): PrivacyPreferences {
  if (typeof window === "undefined") return DEFAULT_PRIVACY_PREFS;
  try {
    const raw = window.localStorage.getItem(PRIVACY_PREFS_KEY);
    if (!raw) return DEFAULT_PRIVACY_PREFS;
    const parsed = JSON.parse(raw) as Partial<PrivacyPreferences>;
    const validVis = (v: unknown, fb: ProfileVisibility): ProfileVisibility =>
      typeof v === "string" && ["public", "friends", "hidden"].includes(v)
        ? (v as ProfileVisibility)
        : fb;
    return {
      locationPresenceVisibility: validVis(
        parsed.locationPresenceVisibility,
        DEFAULT_PRIVACY_PREFS.locationPresenceVisibility,
      ),
      profilePhotosVisibility: validVis(
        parsed.profilePhotosVisibility,
        DEFAULT_PRIVACY_PREFS.profilePhotosVisibility,
      ),
      showOnlineStatus: parsed.showOnlineStatus ?? true,
      readReceipts: parsed.readReceipts ?? true,
      allowMessagesFrom: parsed.allowMessagesFrom === "friends" ? "friends" : "everyone",
      allowGroupInvitesFrom: parsed.allowGroupInvitesFrom === "friends" ? "friends" : "everyone",
    };
  } catch {
    return DEFAULT_PRIVACY_PREFS;
  }
}

export function savePrivacyPrefs(prefs: PrivacyPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_VISIBILITY_KEY);
    window.localStorage.setItem(PRIVACY_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore storage errors */
  }
}
