import { useCallback, useEffect, useMemo, useState } from "react";
import { ClientOnly, createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Copy, Moon, Sun, UserSearch } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import ProfilePublicView from "@/components/profile/ProfilePublicView";
import { useAuth } from "@/hooks/useAuth";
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
  saveSocialGraph,
  SEEDED_COMMUNITY_MEMBERS,
  type SocialGraphState,
  type SocialUserProfile,
} from "@/lib/social-graph";
import "@/components/otaku-go-dashboard.css";

export const Route = createFileRoute("/u/$handle")({
  head: ({ params }) => ({
    meta: [
      { title: `OTAKA — @${params.handle}` },
      {
        name: "description",
        content: `الملف الشخصي العام للعضو @${params.handle} في مجتمع OTAKA.`,
      },
      { property: "og:title", content: `OTAKA — @${params.handle}` },
      {
        property: "og:description",
        content: "استكشف تفاصيل العضو، أفضل الأنميات، والشارات في مجتمع OTAKA.",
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
    return resolvePublicProfileByHandle(handle, {
      email: user?.email,
      authDisplayName: user?.user_metadata?.display_name,
    });
  }, [handle, user?.email, user?.user_metadata?.display_name, profileRevision]);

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
    <div className="ogd-root ogd-public-page-root" dir="rtl">
      <header className="ogd-public-topbar">
        <div className="ogd-public-topbar-inner">
          <Link to="/dashboard" search={{ section: "profile" }} className="ogd-public-back-btn">
            <ArrowRight size={17} />
            <span>العودة للتطبيق</span>
          </Link>

          <Link to="/dashboard" className="ogd-public-brand-link" aria-label="OTAKA">
            <BrandLogo size="sm" />
          </Link>

          <div className="ogd-public-actions-pair">
            <button
              type="button"
              className="ogd-public-theme-btn"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "التبديل إلى الوضع النهاري الدافئ" : "التبديل إلى الوضع الليلي"
              }
              title={theme === "dark" ? "الوضع النهاري الدافئ" : "الوضع الليلي"}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            {resolved && (
              <button
                type="button"
                className="ogd-public-share-btn"
                onClick={() => void handleCopyShareUrl()}
                aria-label="نسخ الرابط العام"
              >
                {copiedPageUrl ? <Check size={16} /> : <Copy size={16} />}
                <span>{copiedPageUrl ? "تم النسخ" : "مشاركة"}</span>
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
                  )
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
          <section className="ogd-public-notfound" aria-label="الحساب غير موجود">
            <div className="ogd-public-notfound-ico">
              <UserSearch size={28} />
            </div>
            <h1>لم يتم العثور على هذا الملف</h1>
            <p>
              لا يوجد عضو بالمعرّف <span dir="ltr">@{normalizeHandleSlug(handle)}</span> في السجل
              الحالي. يمكنك تصفح أعضاء المجتمع المتاحين أو العودة إلى لوحة التحكم.
            </p>

            <div className="ogd-public-suggestions">
              {SEEDED_COMMUNITY_MEMBERS.slice(0, 3).map((member) => (
                <Link
                  key={member.id}
                  to="/u/$handle"
                  params={{ handle: normalizeHandleSlug(member.handle) }}
                  className="ogd-public-suggestion-card"
                >
                  <strong>{member.name}</strong>
                  <span dir="ltr">{member.handle}</span>
                </Link>
              ))}
            </div>

            <Link to="/dashboard" className="ogd-public-home-cta">
              الانتقال إلى لوحة OTAKA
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
