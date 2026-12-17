import { useCallback, useEffect, useMemo, useState } from "react";
import { ClientOnly, createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Copy, Moon, Sun, UserSearch } from "lucide-react";
import BrandLogo from "@/components/shared/BrandLogo";
import ProfilePublicView from "@/components/profile/ProfilePublicView";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { hydrateProfileMedia, OTK_PROFILE_SYNC_EVENT } from "@/lib/profile-customization";
import {
  getProfileShareUrl,
  normalizeHandleSlug,
  resolvePublicProfileByHandle,
} from "@/lib/public-profile";
import {
  getRelationship,
  loadSocialGraph,
  localizeSocialMember,
  saveSocialGraph,
  SEEDED_COMMUNITY_MEMBERS,
  type SocialGraphState,
  type SocialUserProfile,
} from "@/lib/social-graph";
import "@/components/styles/otaku-go-dashboard.css";

export const Route = createFileRoute("/u/$handle")({
  head: ({ params }) => ({
    meta: [
      { title: `OTAKA — @${params.handle}` },
      {
        name: "description",
        content: `Public member profile @${params.handle} on OTAKA · الملف الشخصي العام @${params.handle}.`,
      },
      { property: "og:title", content: `OTAKA — @${params.handle}` },
      {
        property: "og:description",
        content: "Explore member badges, favorite anime, and community activity on OTAKA.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PublicProfileRoutePage,
});

function PublicProfileClientPage({ handle }: { handle: string }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { locale, dict, toggleLocale } = useI18n();
  const pp = dict.dashboard.publicProfile;
  const [socialGraph, setSocialGraph] = useState<SocialGraphState>(() => loadSocialGraph());
  const [copiedPageUrl, setCopiedPageUrl] = useState(false);
  const [profileRevision, setProfileRevision] = useState(0);

  useEffect(() => {
    void hydrateProfileMedia();
    const onSync = () => setProfileRevision((r) => r + 1);
    window.addEventListener(OTK_PROFILE_SYNC_EVENT, onSync);
    return () => window.removeEventListener(OTK_PROFILE_SYNC_EVENT, onSync);
  }, []);

  const resolved = useMemo(() => {
    void profileRevision;
    return resolvePublicProfileByHandle(
      handle,
      {
        email: user?.email,
        authDisplayName: user?.user_metadata?.display_name,
      },
      locale,
    );
  }, [handle, user?.email, user?.user_metadata?.display_name, profileRevision, locale]);

  useEffect(() => {
    setSocialGraph(loadSocialGraph());
  }, [handle]);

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

  const handleCancelRequest = useCallback(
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

  const handleMessageMember = useCallback(
    (member: SocialUserProfile) => {
      void navigate({
        to: "/dashboard",
        search: { section: "messages", chatUser: member.id },
      });
    },
    [navigate],
  );

  const handleCopyShareUrl = async () => {
    if (!resolved) return;
    try {
      await navigator.clipboard.writeText(getProfileShareUrl(resolved.profile.handle));
      setCopiedPageUrl(true);
      window.setTimeout(() => setCopiedPageUrl(false), 1600);
    } catch {
      /* ignore clipboard unavailability */
    }
  };

  return (
    <div className="ogd-root ogd-public-page-root">
      <header className="ogd-public-topbar">
        <div className="ogd-public-topbar-inner">
          <Link to="/dashboard" search={{ section: "profile" }} className="ogd-public-back-btn">
            <ArrowRight size={17} className="ogd-rtl-flip" />
            <span>{pp.publicPageBack}</span>
          </Link>

          <Link to="/dashboard" className="ogd-public-brand-link" aria-label={dict.common.appName}>
            <BrandLogo size="sm" />
          </Link>

          <div className="ogd-public-actions-pair">
            <button
              type="button"
              className="ogd-public-theme-btn"
              onClick={toggleLocale}
              aria-label={
                locale === "ar" ? dict.header.switchToEnglish : dict.header.switchToArabic
              }
              title={locale === "ar" ? dict.header.switchToEnglish : dict.header.switchToArabic}
            >
              <span style={{ fontSize: "0.75rem", fontWeight: 800 }}>
                {locale === "ar" ? dict.common.shortEn : dict.common.shortAr}
              </span>
            </button>

            <button
              type="button"
              className="ogd-public-theme-btn"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? dict.header.switchToLight : dict.header.switchToDark}
              title={theme === "dark" ? dict.header.lightTitle : dict.header.darkTitle}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            {resolved && (
              <button
                type="button"
                className="ogd-public-share-btn"
                onClick={() => void handleCopyShareUrl()}
                aria-label={pp.copyPublicAria}
              >
                {copiedPageUrl ? <Check size={16} /> : <Copy size={16} />}
                <span>{copiedPageUrl ? pp.copiedBtn : pp.shareBtn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="ogd-public-main">
        {resolved ? (
          <ProfilePublicView
            profile={resolved.profile}
            relationship={
              resolved.isOwner
                ? { friendship: "none", following: false }
                : getRelationship(socialGraph, resolved.profile.id)
            }
            isSelfPreview={resolved.isOwner}
            isStandaloneRoute
            previewFriends={
              resolved.isOwner
                ? SEEDED_COMMUNITY_MEMBERS.filter(
                    (m) => getRelationship(socialGraph, m.id).friendship === "friends",
                  ).map((m) => localizeSocialMember(m, locale))
                : []
            }
            onOpenPrivacy={() => {
              void navigate({ to: "/dashboard", search: { section: "profile" } });
            }}
            onAddFriend={handleAddFriend}
            onCancelRequest={handleCancelRequest}
            onUnfriend={handleUnfriend}
            onToggleFollow={handleToggleFollow}
            onMessage={handleMessageMember}
          />
        ) : (
          <section className="ogd-public-notfound" aria-label={pp.notFoundAria}>
            <div className="ogd-public-notfound-ico">
              <UserSearch size={28} />
            </div>
            <h1>{pp.notFoundTitle}</h1>
            <p>
              {pp.notFoundPrefix} <span dir="ltr">@{normalizeHandleSlug(handle)}</span>{" "}
              {pp.notFoundSuffix}
            </p>

            <div className="ogd-public-suggestions">
              {SEEDED_COMMUNITY_MEMBERS.slice(0, 3).map((rawMember) => {
                const member = localizeSocialMember(rawMember, locale);
                return (
                  <Link
                    key={member.id}
                    to="/u/$handle"
                    params={{ handle: normalizeHandleSlug(member.handle) }}
                    className="ogd-public-suggestion-card"
                  >
                    <strong>{member.name}</strong>
                    <span dir="ltr">{member.handle}</span>
                  </Link>
                );
              })}
            </div>

            <Link to="/dashboard" className="ogd-public-home-cta">
              {pp.goToDashboard}
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}

function PublicProfileRoutePage() {
  const { handle } = Route.useParams();
  return (
    <ClientOnly fallback={<div className="min-h-screen bg-background" />}>
      <PublicProfileClientPage handle={handle} />
    </ClientOnly>
  );
}
