import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Award,
  Briefcase,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  Languages,
  Link2,
  Lock,
  MapPin,
  MessageSquare,
  Send,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Tv,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import { computeProfileProgress } from "../../lib/profile-progress";
import { parseProfileTags } from "../../lib/profile-customization";
import { getProfileShareUrl, normalizeHandleSlug } from "../../lib/public-profile";
import { emitSmartNotification } from "../../lib/smart-notifications";
import type {
  FriendshipStatus,
  RelationshipRecord,
  SocialUserProfile,
} from "../../lib/social-graph";
import MediaLightbox, { type LightboxMediaItem } from "../MediaLightbox";
import { PinnedQuotesCarousel, getAdaptiveChipTier } from "./TopFavoritesShowcase";

export type PreviewPerspective = "public" | "friend";

export type ProfilePublicViewProps = {
  profile: SocialUserProfile;
  relationship: RelationshipRecord;
  isSelfPreview?: boolean;
  isStandaloneRoute?: boolean;
  previewFriends?: SocialUserProfile[];
  onOpenPrivacy?: () => void;
  onAddFriend: (targetId: string) => void;
  onCancelRequest: (targetId: string) => void;
  onUnfriend: (targetId: string, alsoUnfollow: boolean) => void;
  onToggleFollow: (targetId: string) => void;
  onMessage: (profile: SocialUserProfile) => void;
  onNavigateClose?: () => void;
};

export default function ProfilePublicView({
  profile,
  relationship,
  isSelfPreview = false,
  isStandaloneRoute = false,
  previewFriends = [],
  onOpenPrivacy,
  onAddFriend,
  onCancelRequest,
  onUnfriend,
  onToggleFollow,
  onMessage,
  onNavigateClose,
}: ProfilePublicViewProps) {
  const [unfriendConfirm, setUnfriendConfirm] = useState(false);
  const [copiedField, setCopiedField] = useState<"handle" | "link" | null>(null);
  const [subTab, setSubTab] = useState<"overview" | "friends" | "badges">("overview");
  const [previewRole, setPreviewRole] = useState<PreviewPerspective>("public");
  const [autoCoverSlide, setAutoCoverSlide] = useState<0 | 1>(0);
  const [previewActionHint, setPreviewActionHint] = useState<string | null>(null);

  // Interactive sandbox simulation state when owner previews as visitor
  const [sandboxFriendship, setSandboxFriendship] = useState<FriendshipStatus>("none");
  const [sandboxFollowing, setSandboxFollowing] = useState(false);
  const [sandboxComposerOpen, setSandboxComposerOpen] = useState(false);
  const [sandboxMessageText, setSandboxMessageText] = useState("");
  const [sandboxSentMessage, setSandboxSentMessage] = useState<string | null>(null);
  const [photoLightbox, setPhotoLightbox] = useState<{
    items: LightboxMediaItem[];
    initialIndex: number;
  } | null>(null);
  const [photoLockNotice, setPhotoLockNotice] = useState<string | null>(null);

  useEffect(() => {
    setUnfriendConfirm(false);
    setCopiedField(null);
    setSubTab("overview");
    setPreviewRole("public");
    setAutoCoverSlide(0);
    setPreviewActionHint(null);
    setSandboxFriendship("none");
    setSandboxFollowing(false);
    setSandboxComposerOpen(false);
    setSandboxMessageText("");
    setSandboxSentMessage(null);
  }, [profile.id, isSelfPreview]);

  useEffect(() => {
    setPhotoLightbox(null);
    setPhotoLockNotice(null);
  }, [profile.id, previewRole, isSelfPreview]);

  useEffect(() => {
    if (!previewActionHint) return;
    const timer = window.setTimeout(() => setPreviewActionHint(null), 3600);
    return () => window.clearTimeout(timer);
  }, [previewActionHint]);

  useEffect(() => {
    if (!photoLockNotice) return;
    const timer = window.setTimeout(() => setPhotoLockNotice(null), 3400);
    return () => window.clearTimeout(timer);
  }, [photoLockNotice]);

  useEffect(() => {
    if (profile.coverMode !== "auto" || (!profile.coverPrimary && !profile.coverSecondary)) {
      return;
    }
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
  }, [profile]);

  const initial = profile.name.trim()[0]?.toUpperCase() || "أ";
  const handleSlug = normalizeHandleSlug(profile.handle);
  const shareUrl = getProfileShareUrl(profile.handle);

  const copyText = async (field: "handle" | "link", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1600);
    } catch {
      /* ignore clipboard unavailability */
    }
  };

  const priv = profile.privacy ?? {
    locationPresenceVisibility: "friends",
    profilePhotosVisibility: "public",
    showOnlineStatus: true,
    allowMessagesFrom: "everyone",
  };

  const viewerIsFriend = isSelfPreview
    ? previewRole === "friend"
    : relationship.friendship === "friends";

  const canSeePresenceLocation =
    priv.locationPresenceVisibility === "public" ||
    (priv.locationPresenceVisibility === "friends" && viewerIsFriend);

  const photosVisibility = priv.profilePhotosVisibility ?? "public";
  const canInspectPhotos =
    photosVisibility === "public" || (photosVisibility === "friends" && viewerIsFriend);

  const canSeeOnlineDot = (priv.showOnlineStatus ?? true) && canSeePresenceLocation;

  const canMessageVisitor = (priv.allowMessagesFrom ?? "everyone") === "everyone" || viewerIsFriend;

  const presenceScopeLabel =
    priv.locationPresenceVisibility === "public"
      ? "عام للجميع"
      : priv.locationPresenceVisibility === "friends"
        ? "الأصدقاء فقط"
        : "مخفي تماماً";

  const pinnedQuotes = profile.pinnedQuotes ?? [];

  const activeRelationship: RelationshipRecord = isSelfPreview
    ? previewRole === "friend"
      ? {
          friendship: sandboxFriendship === "none" ? "friends" : sandboxFriendship,
          following: sandboxFollowing,
        }
      : {
          friendship: sandboxFriendship,
          following: sandboxFollowing,
        }
    : relationship;

  const handleSwitchRole = (role: PreviewPerspective) => {
    setPreviewRole(role);
    setSandboxFriendship(role === "friend" ? "friends" : "none");
    setSandboxFollowing(role === "friend");
    setSandboxComposerOpen(false);
    setSandboxSentMessage(null);
    setUnfriendConfirm(false);
    setPreviewActionHint(null);
  };

  const handleSandboxSendTestMessage = () => {
    const cleaned = sandboxMessageText.trim();
    if (!cleaned) return;
    setSandboxSentMessage(cleaned);
    setSandboxMessageText("");
    setSandboxComposerOpen(false);
    emitSmartNotification({
      category: "message",
      title: `رسالة اختبار زائر إلى ${profile.name}`,
      body: cleaned,
      action: { type: "profile" },
    });
    setPreviewActionHint("تم إرسال رسالة الاختبار ومعاينتها في إشعارات التطبيق.");
  };

  const followerDelta = isSelfPreview
    ? sandboxFollowing && previewRole === "public"
      ? 1
      : 0
    : relationship.following
      ? 1
      : 0;

  const visitorProgress = computeProfileProgress({
    watchingCount: profile.listSummary?.watching ?? 0,
    completedCount: profile.listSummary?.completed ?? 0,
    bestScore: Math.max(0, Math.round(profile.xp * 0.28)),
    learningXp: Math.max(0, Math.round(profile.xp * 0.18)),
    practicedTotal: Math.max(2, (profile.badgesSummary?.unlocked ?? 2) * 3),
    unlockedBadgesCount: profile.badgesSummary?.unlocked ?? 2,
    totalBadgesCount: profile.badgesSummary?.total ?? 8,
  });

  const isDual =
    profile.coverMode === "dual" || (!profile.coverMode && Boolean(profile.coverSecondary));
  const isAuto = profile.coverMode === "auto";

  const coverGallery: LightboxMediaItem[] = [];
  if (profile.coverPrimary) {
    coverGallery.push({
      src: profile.coverPrimary,
      alt: `صورة الغلاف — ${profile.name}`,
      label: isDual || isAuto ? "الغلاف الأساسي" : "صورة الغلاف",
    });
  }
  if ((isDual || isAuto) && profile.coverSecondary) {
    coverGallery.push({
      src: profile.coverSecondary,
      alt: `الغلاف الثاني — ${profile.name}`,
      label: "الغلاف الثانوي",
    });
  }

  const triggerPhotoLockNotice = () => {
    setPhotoLockNotice(
      photosVisibility === "friends"
        ? "معاينة وتحميل الصور متاحان للأصدقاء المضافين فقط حسب إعدادات الخصوصية."
        : "قام صاحب الملف بتقييد معاينة وتحميل الصور (أنا فقط).",
    );
  };

  const handleInspectCover = (slideIndex = 0) => {
    if (coverGallery.length === 0) return;
    if (!canInspectPhotos) {
      triggerPhotoLockNotice();
      return;
    }
    setPhotoLightbox({
      items: coverGallery,
      initialIndex: Math.max(0, Math.min(slideIndex, coverGallery.length - 1)),
    });
  };

  const handleInspectAvatar = () => {
    if (!profile.avatar) return;
    if (!canInspectPhotos) {
      triggerPhotoLockNotice();
      return;
    }
    setPhotoLightbox({
      items: [
        {
          src: profile.avatar,
          alt: `الصورة الشخصية — ${profile.name}`,
          label: "الصورة الشخصية",
        },
      ],
      initialIndex: 0,
    });
  };

  return (
    <div className="ogd-visitor-body">
      {isSelfPreview && (
        <div className="ogd-visitor-banner-note" aria-label="لوحة وضع المعاينة">
          <div className="ogd-visitor-sandbox-top">
            <div className="ogd-visitor-note-copy">
              <Shield size={16} />
              <span>
                {isStandaloneRoute
                  ? "رابط ملفك العام المباشر — جرّب تفاعل الزوار أو بدّل المنظور"
                  : "معاينة الزائر التفاعلية — جرّب أزرار الصداقة والمراسلة كما يراها الآخرون"}
              </span>
            </div>

            <div className="ogd-visitor-sandbox-tools">
              {!isStandaloneRoute && (
                <Link
                  to="/u/$handle"
                  params={{ handle: handleSlug }}
                  className="ogd-visitor-manage-btn"
                  onClick={() => onNavigateClose?.()}
                >
                  <ExternalLink size={14} />
                  <span>فتح الرابط العام</span>
                </Link>
              )}
              {onOpenPrivacy && (
                <button type="button" className="ogd-visitor-manage-btn" onClick={onOpenPrivacy}>
                  <SlidersHorizontal size={14} />
                  <span>الخصوصية</span>
                </button>
              )}
            </div>
          </div>

          <div className="ogd-visitor-role-switch" role="tablist" aria-label="منظور المعاينة">
            <button
              type="button"
              role="tab"
              aria-selected={previewRole === "public"}
              className={previewRole === "public" ? "active" : ""}
              onClick={() => handleSwitchRole("public")}
            >
              زائر عام (غير صديق)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={previewRole === "friend"}
              className={previewRole === "friend" ? "active" : ""}
              onClick={() => handleSwitchRole("friend")}
            >
              كصديق مضاف
            </button>
          </div>

          <div className="ogd-visitor-diag-strip">
            <span
              className={`ogd-visitor-diag-item ${canSeePresenceLocation ? "is-open" : "is-locked"}`}
            >
              التواجد والموقع:{" "}
              <strong>{canSeePresenceLocation ? "ظاهر" : `مخفي (${presenceScopeLabel})`}</strong>
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span className={`ogd-visitor-diag-item ${canSeeOnlineDot ? "is-open" : "is-locked"}`}>
              متصل الآن: <strong>{canSeeOnlineDot ? "ظاهر" : "مخفي"}</strong>
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span
              className={`ogd-visitor-diag-item ${canMessageVisitor ? "is-open" : "is-locked"}`}
            >
              المراسلة: <strong>{canMessageVisitor ? "متاحة" : "للأصدقاء فقط"}</strong>
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span className={`ogd-visitor-diag-item ${canInspectPhotos ? "is-open" : "is-locked"}`}>
              معاينة الصور:{" "}
              <strong>
                {canInspectPhotos
                  ? "متاحة"
                  : photosVisibility === "friends"
                    ? "للأصدقاء فقط"
                    : "مغلقة"}
              </strong>
            </span>
          </div>
        </div>
      )}

      <div className="ogd-profile-header">
        <div
          className={`ogd-profile-banner ${isDual ? "is-dual" : isAuto ? "is-auto" : "is-single"} ${
            coverGallery.length > 0 ? (canInspectPhotos ? "is-inspectable" : "is-locked") : ""
          }`}
          role={coverGallery.length > 0 ? "button" : undefined}
          tabIndex={coverGallery.length > 0 ? 0 : undefined}
          aria-label={
            coverGallery.length > 0
              ? canInspectPhotos
                ? "معاينة وتحميل صورة الغلاف"
                : "صورة الغلاف محمية حسب الخصوصية"
              : undefined
          }
          onClick={() =>
            handleInspectCover(isAuto && autoCoverSlide === 1 && profile.coverSecondary ? 1 : 0)
          }
          onKeyDown={(e) => {
            if (coverGallery.length > 0 && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              handleInspectCover(isAuto && autoCoverSlide === 1 && profile.coverSecondary ? 1 : 0);
            }
          }}
        >
          {isAuto ? (
            <>
              <div
                className={`ogd-banner-pane ogd-auto-layer ${
                  autoCoverSlide === 0 || !profile.coverSecondary ? "visible" : ""
                }`}
                style={
                  profile.coverPrimary
                    ? { backgroundImage: `url(${profile.coverPrimary})` }
                    : undefined
                }
              />
              <div
                className={`ogd-banner-pane ogd-banner-pane--secondary ogd-auto-layer ${
                  autoCoverSlide === 1 && profile.coverSecondary ? "visible" : ""
                }`}
                style={
                  profile.coverSecondary
                    ? { backgroundImage: `url(${profile.coverSecondary})` }
                    : undefined
                }
              />
            </>
          ) : (
            <>
              <div
                className="ogd-banner-pane"
                style={
                  profile.coverPrimary
                    ? { backgroundImage: `url(${profile.coverPrimary})` }
                    : undefined
                }
              />
              {isDual && (
                <>
                  <span className="ogd-banner-divider" aria-hidden="true" />
                  <div
                    className="ogd-banner-pane ogd-banner-pane--secondary"
                    style={
                      profile.coverSecondary
                        ? { backgroundImage: `url(${profile.coverSecondary})` }
                        : undefined
                    }
                    onClick={(e) => {
                      if (!profile.coverSecondary) return;
                      e.stopPropagation();
                      handleInspectCover(profile.coverPrimary ? 1 : 0);
                    }}
                  />
                </>
              )}
            </>
          )}
        </div>

        <div className="ogd-profile-hero-body">
          <div className="ogd-avatar-ring-wrap">
            <div
              className={`ogd-avatar-large ${
                profile.avatar ? (canInspectPhotos ? "is-inspectable" : "is-locked") : ""
              }`}
              role={profile.avatar ? "button" : undefined}
              tabIndex={profile.avatar ? 0 : undefined}
              aria-label={
                profile.avatar
                  ? canInspectPhotos
                    ? "معاينة وتحميل الصورة الشخصية"
                    : "الصورة الشخصية محمية حسب الخصوصية"
                  : undefined
              }
              onClick={handleInspectAvatar}
              onKeyDown={(e) => {
                if (profile.avatar && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  handleInspectAvatar();
                }
              }}
              style={
                profile.avatar
                  ? {
                      backgroundImage: `url(${profile.avatar})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      color: "transparent",
                    }
                  : { background: profile.color, color: "#08121a" }
              }
            >
              {!profile.avatar && initial}
            </div>
          </div>

          <div className="ogd-profile-name">{profile.name}</div>
          {profile.title && <div className="ogd-profile-custom-title">{profile.title}</div>}

          <div className="ogd-profile-handle">
            {canSeeOnlineDot && (
              <>
                <span
                  className="ogd-status-dot"
                  style={{
                    background: profile.socialStatusColor,
                    boxShadow: `0 0 8px ${profile.socialStatusColor}`,
                  }}
                  aria-hidden="true"
                />
                <span>{profile.socialStatusLabel}</span>
                <span>·</span>
              </>
            )}
            <span dir="ltr">{profile.handle}</span>
            <button
              type="button"
              className="ogd-copy-inline-btn"
              onClick={() => void copyText("handle", profile.handle)}
              aria-label="نسخ اسم المستخدم"
            >
              {copiedField === "handle" ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>

          <div className="ogd-social-capsule-bar tabular-nums">
            <span className="ogd-social-cap-item">
              <strong>{profile.friendsCount}</strong> صديق
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span className="ogd-social-cap-item">
              <strong>{profile.followersCount + followerDelta}</strong> متابِع
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span className="ogd-social-cap-item">
              <strong>{profile.followingCount}</strong> يتابعه
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span className="ogd-social-cap-xp">{profile.xp} XP</span>
          </div>

          {profile.mutualFriends > 0 && (
            <div className="ogd-profile-rank">
              <Users size={14} />
              <span className="tabular-nums">{profile.mutualFriends} أصدقاء مشتركين</span>
            </div>
          )}

          {profile.bio && (
            <div className="ogd-bio-box">
              <p>{profile.bio}</p>
            </div>
          )}

          {/* Crisp, fully interactive Visitor Actions */}
          <div className="ogd-visitor-actions">
            {activeRelationship.friendship === "none" && (
              <button
                type="button"
                className="ogd-visitor-btn primary"
                onClick={() => {
                  if (isSelfPreview) {
                    setSandboxFriendship("pending_sent");
                    setSandboxFollowing(true);
                    setPreviewActionHint(
                      "تم إرسال طلب صداقة تجريبي وتفعيل المتابعة تلقائياً — اضغط مجدداً لإلغاء الطلب.",
                    );
                    return;
                  }
                  onAddFriend(profile.id);
                }}
              >
                <UserPlus size={16} />
                <span>إضافة صديق</span>
              </button>
            )}

            {activeRelationship.friendship === "pending_sent" && (
              <button
                type="button"
                className="ogd-visitor-btn secondary"
                onClick={() => {
                  if (isSelfPreview) {
                    setSandboxFriendship("none");
                    setPreviewActionHint("تم سحب طلب الصداقة التجريبي.");
                    return;
                  }
                  onCancelRequest(profile.id);
                }}
              >
                <Clock size={16} />
                <span>تم إرسال الطلب</span>
              </button>
            )}

            {activeRelationship.friendship === "friends" && (
              <button
                type="button"
                className="ogd-visitor-btn friends"
                onClick={() => setUnfriendConfirm(true)}
              >
                <UserCheck size={16} />
                <span>أصدقاء</span>
              </button>
            )}

            <button
              type="button"
              className={`ogd-visitor-btn ${activeRelationship.following ? "following" : "secondary"}`}
              onClick={() => {
                if (isSelfPreview) {
                  const next = !sandboxFollowing;
                  setSandboxFollowing(next);
                  setPreviewActionHint(
                    next
                      ? "تم تفعيل المتابعة في وضع التجربة."
                      : "تم إلغاء المتابعة في وضع التجربة.",
                  );
                  return;
                }
                onToggleFollow(profile.id);
              }}
            >
              {activeRelationship.following ? <Check size={16} /> : <Users size={16} />}
              <span>{activeRelationship.following ? "تتابعه" : "متابعة"}</span>
            </button>

            {canMessageVisitor ? (
              <button
                type="button"
                className="ogd-visitor-btn message"
                onClick={() => {
                  if (isSelfPreview) {
                    setSandboxComposerOpen((v) => !v);
                    return;
                  }
                  onMessage(profile);
                }}
              >
                <MessageSquare size={16} />
                <span>مراسلة</span>
              </button>
            ) : (
              <button
                type="button"
                className="ogd-visitor-btn locked-msg"
                onClick={() => {
                  setPreviewActionHint(
                    isSelfPreview
                      ? "المراسلة مقفلة لغير الأصدقاء حسب إعداد «من يمكنه مراسلتك». جرّب التبديل لمنظور «كصديق مضاف»."
                      : `يقصر ${profile.name} المراسلات المباشرة على الأصدقاء فقط.`,
                  );
                }}
              >
                <Lock size={15} />
                <span>للأصدقاء فقط</span>
              </button>
            )}

            <button
              type="button"
              className="ogd-visitor-btn icon-only"
              onClick={() => void copyText("link", shareUrl)}
              aria-label="نسخ رابط الملف"
              title="نسخ رابط الملف"
            >
              {copiedField === "link" ? <Check size={16} /> : <Copy size={16} />}
            </button>
          </div>

          {isSelfPreview && sandboxComposerOpen && canMessageVisitor && (
            <div className="ogd-visitor-test-composer" aria-label="تجربة إرسال رسالة كزائر">
              <div className="ogd-visitor-test-head">
                <strong>تجربة مراسلة الزائر</strong>
                <span>تحاكي إرسال رسالة فورية إلى {profile.name}</span>
              </div>
              <div className="ogd-visitor-test-row">
                <input
                  type="text"
                  value={sandboxMessageText}
                  onChange={(e) => setSandboxMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSandboxSendTestMessage();
                  }}
                  placeholder="اكتب رسالة تجريبية بصفتك زائراً..."
                  aria-label="نص رسالة الزائر التجريبية"
                />
                <button
                  type="button"
                  onClick={handleSandboxSendTestMessage}
                  disabled={!sandboxMessageText.trim()}
                >
                  <Send size={15} />
                  <span>إرسال</span>
                </button>
              </div>
            </div>
          )}

          {isSelfPreview && sandboxSentMessage && (
            <div className="ogd-visitor-sent-preview" role="status">
              <Check size={15} />
              <span>آخر رسالة تجريبية مُرسلة: «{sandboxSentMessage}»</span>
            </div>
          )}

          {previewActionHint && (
            <div className="ogd-visitor-action-toast" role="status">
              {previewActionHint}
            </div>
          )}

          {!isSelfPreview &&
            relationship.friendship === "pending_sent" &&
            relationship.following && (
              <p className="ogd-follow-auto-hint">
                تمت متابعة {profile.name} تلقائياً مع طلب الصداقة — يمكنك الضغط على «تتابعه» لإلغاء
                المتابعة.
              </p>
            )}

          {unfriendConfirm && (
            <div
              className="ogd-unfriend-prompt"
              role="alertdialog"
              aria-label="تأكيد إلغاء الصداقة"
            >
              <div className="ogd-unfriend-title">
                <UserMinus size={17} />
                <span>هل تريد إلغاء صداقة {profile.name}؟</span>
              </div>
              <p>يمكنك اختيار إلغاء المتابعة أيضاً أو الاستمرار بمتابعة منشوراته.</p>
              <div className="ogd-unfriend-choices">
                <button
                  type="button"
                  className="danger"
                  onClick={() => {
                    if (isSelfPreview) {
                      setSandboxFriendship("none");
                      setSandboxFollowing(false);
                      setUnfriendConfirm(false);
                      setPreviewActionHint("تمت محاكاة إلغاء الصداقة والمتابعة معاً.");
                      return;
                    }
                    onUnfriend(profile.id, true);
                    setUnfriendConfirm(false);
                  }}
                >
                  إلغاء الصداقة وإلغاء المتابعة
                </button>
                <button
                  type="button"
                  className="neutral"
                  onClick={() => {
                    if (isSelfPreview) {
                      setSandboxFriendship("none");
                      setUnfriendConfirm(false);
                      setPreviewActionHint("تمت محاكاة إلغاء الصداقة مع الإبقاء على المتابعة.");
                      return;
                    }
                    onUnfriend(profile.id, false);
                    setUnfriendConfirm(false);
                  }}
                >
                  إلغاء الصداقة فقط (تبقى المتابعة)
                </button>
                <button type="button" className="cancel" onClick={() => setUnfriendConfirm(false)}>
                  تراجع
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="ogd-fb-tabs" role="tablist" aria-label="أقسام ملف العضو">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "overview"}
          className={`ogd-fb-tab ${subTab === "overview" ? "active" : ""}`}
          onClick={() => setSubTab("overview")}
        >
          نظرة عامة
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "friends"}
          className={`ogd-fb-tab ${subTab === "friends" ? "active" : ""}`}
          onClick={() => setSubTab("friends")}
        >
          الأصدقاء ({profile.friendsCount})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "badges"}
          className={`ogd-fb-tab ${subTab === "badges" ? "active" : ""}`}
          onClick={() => setSubTab("badges")}
        >
          الأنمي والشارات
        </button>
      </div>

      {subTab === "overview" && (
        <>
          <div className="ogd-details-card">
            <div className="ogd-details-head">
              <h3>التفاصيل الشخصية</h3>
            </div>

            <div className="ogd-details-list">
              <div className="ogd-details-row">
                <span className="ogd-details-ico">
                  <Award size={16} />
                </span>
                <div className="ogd-details-row-copy">
                  <span className="ogd-details-row-label">الرتبة</span>
                  <strong className="ogd-details-row-value">
                    {profile.rankTitle || "عضو متفاعل"} ·{" "}
                    <span className="tabular-nums">{profile.xp} XP</span>
                  </strong>
                </div>
              </div>

              {profile.title &&
                (() => {
                  const titleTags = parseProfileTags(profile.title);
                  return (
                    <div className="ogd-details-row">
                      <span className="ogd-details-ico">
                        <Briefcase size={16} />
                      </span>
                      <div className="ogd-details-row-copy">
                        <span className="ogd-details-row-label">اللقب والتخصص</span>
                        {titleTags.length > 1 ? (
                          <div className="ogd-detail-tags">
                            {titleTags.map((tag) => (
                              <span key={`pub-title-${tag}`} className="ogd-detail-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <strong className="ogd-details-row-value">{profile.title}</strong>
                        )}
                      </div>
                    </div>
                  );
                })()}

              {canSeePresenceLocation && (
                <div className="ogd-details-row">
                  <span className="ogd-details-ico">
                    <Heart size={16} />
                  </span>
                  <div className="ogd-details-row-copy">
                    <span className="ogd-details-row-label">الحالة الاجتماعية</span>
                    <strong className="ogd-details-row-value">{profile.socialStatusLabel}</strong>
                  </div>
                </div>
              )}

              <div className="ogd-details-row">
                <span className="ogd-details-ico">
                  <Languages size={16} />
                </span>
                <div className="ogd-details-row-copy">
                  <span className="ogd-details-row-label">اللغات</span>
                  {profile.languages.length > 0 ? (
                    <div className="ogd-detail-tags">
                      {profile.languages.map((lang) => (
                        <span key={`pub-lang-${lang}`} className="ogd-detail-tag">
                          {lang}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <strong className="ogd-details-row-value">العربية</strong>
                  )}
                </div>
              </div>

              {profile.interests &&
                (() => {
                  const interestTags = parseProfileTags(profile.interests);
                  return (
                    <div className="ogd-details-row">
                      <span className="ogd-details-ico">
                        <Sparkles size={16} />
                      </span>
                      <div className="ogd-details-row-copy">
                        <span className="ogd-details-row-label">الاهتمامات</span>
                        {interestTags.length > 0 ? (
                          <div className="ogd-detail-tags">
                            {interestTags.map((tag) => (
                              <span key={`pub-int-${tag}`} className="ogd-detail-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <strong className="ogd-details-row-value">{profile.interests}</strong>
                        )}
                      </div>
                    </div>
                  );
                })()}

              {canSeePresenceLocation &&
                profile.city &&
                (() => {
                  const cityTags = parseProfileTags(profile.city);
                  return (
                    <div className="ogd-details-row">
                      <span className="ogd-details-ico">
                        <MapPin size={16} />
                      </span>
                      <div className="ogd-details-row-copy">
                        <span className="ogd-details-row-label">المدينة / النادي</span>
                        {cityTags.length > 1 ? (
                          <div className="ogd-detail-tags">
                            {cityTags.map((tag) => (
                              <span key={`pub-city-${tag}`} className="ogd-detail-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <strong className="ogd-details-row-value">{profile.city}</strong>
                        )}
                      </div>
                    </div>
                  );
                })()}

              {isSelfPreview && !canSeePresenceLocation && (
                <div className="ogd-visitor-inline-note">
                  <Lock size={14} />
                  <span>
                    الحالة الاجتماعية والمدينة مخفية في هذا المنظور ({presenceScopeLabel}).
                  </span>
                  {onOpenPrivacy && (
                    <button type="button" onClick={onOpenPrivacy}>
                      تعديل
                    </button>
                  )}
                </div>
              )}

              <div className="ogd-details-row">
                <span className="ogd-details-ico">
                  <Link2 size={16} />
                </span>
                <div className="ogd-details-row-copy">
                  <span className="ogd-details-row-label">رابط الملف العام</span>
                  <span className="ogd-details-link-text" dir="ltr">
                    {shareUrl}
                  </span>
                </div>
                <button
                  type="button"
                  className="ogd-copy-inline-btn"
                  onClick={() => void copyText("link", shareUrl)}
                  aria-label="نسخ رابط الملف"
                >
                  {copiedField === "link" ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
            </div>
          </div>

          <div className="ogd-top3-grid">
            <div className="ogd-top3-card">
              <div className="ogd-top3-title">
                <Tv size={15} />
                <span>أفضل الأنميات</span>
                <span className="ogd-fav-mini-count tabular-nums">{profile.topAnime.length}</span>
              </div>
              <ul className="ogd-fav-flow">
                {profile.topAnime.map((title, idx) => (
                  <li
                    key={`vis-an-${title}-${idx}`}
                    className={`ogd-fav-chip ${getAdaptiveChipTier(title)}`}
                  >
                    <span className="ogd-top3-rank tabular-nums">#{idx + 1}</span>
                    <span className="ogd-fav-chip-name">{title}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ogd-top3-card">
              <div className="ogd-top3-title">
                <UserCheck size={15} />
                <span>أفضل الشخصيات</span>
                <span className="ogd-fav-mini-count tabular-nums">
                  {profile.topCharacters.length}
                </span>
              </div>
              <ul className="ogd-fav-flow">
                {profile.topCharacters.map((name, idx) => (
                  <li
                    key={`vis-ch-${name}-${idx}`}
                    className={`ogd-fav-chip ${getAdaptiveChipTier(name)}`}
                  >
                    <span className="ogd-top3-rank tabular-nums">#{idx + 1}</span>
                    <span className="ogd-fav-chip-name">{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <PinnedQuotesCarousel pinnedQuotes={pinnedQuotes} readOnly />
        </>
      )}

      {subTab === "friends" && (
        <div className="ogd-details-card">
          <div className="ogd-details-head">
            <h3>شبكة الأصدقاء</h3>
            <span className="ogd-fav-mini-count tabular-nums">{profile.friendsCount} صديق</span>
          </div>

          {isSelfPreview && previewFriends.length > 0 ? (
            <div className="ogd-fb-friends-grid">
              {previewFriends.map((friend) => {
                const fInitial = friend.name.trim()[0]?.toUpperCase() || "أ";
                return (
                  <Link
                    key={`prev-fr-${friend.id}`}
                    to="/u/$handle"
                    params={{ handle: normalizeHandleSlug(friend.handle) }}
                    className="ogd-friend-tile"
                    onClick={() => onNavigateClose?.()}
                  >
                    <div className="ogd-friend-tile-av-wrap">
                      <div
                        className="ogd-friend-tile-av"
                        style={
                          friend.avatar
                            ? {
                                backgroundImage: `url(${friend.avatar})`,
                                color: "transparent",
                              }
                            : { background: friend.color }
                        }
                      >
                        {!friend.avatar && fInitial}
                      </div>
                      {friend.online && <span className="ogd-friend-online-dot" />}
                    </div>
                    <div className="ogd-friend-tile-copy">
                      <strong className="ogd-friend-tile-name">{friend.name}</strong>
                      <small className="ogd-friend-tile-sub">{friend.title}</small>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="ogd-visitor-tab-note">
              {profile.mutualFriends > 0
                ? `يجمعكما ${profile.mutualFriends} أصدقاء مشتركين داخل مجتمع OTAKA من أصل ${profile.friendsCount} صديقاً.`
                : `يتواصل ${profile.name} مع ${profile.friendsCount} صديقاً ويحظى بمتابعة ${profile.followersCount} عضواً.`}
            </p>
          )}
        </div>
      )}

      {subTab === "badges" && (
        <div className="ogd-level-progress-card">
          <div className="ogd-level-top">
            <div>
              <span className="ogd-level-kicker">نشاط العضو والشارات</span>
              <strong className="ogd-level-rank">{profile.rankTitle || "عضو OTAKA"}</strong>
            </div>
            <span className="ogd-level-xp-readout tabular-nums">{profile.xp} XP</span>
          </div>

          <div className="ogd-level-bar-wrap">
            <div className="ogd-level-bar-track" aria-hidden="true">
              <div
                className="ogd-level-bar-fill"
                style={{ width: `${visitorProgress.progressPct}%` }}
              />
            </div>
            <div className="ogd-level-bar-meta tabular-nums">
              <span>{profile.rankTitle || "عضو OTAKA"}</span>
              <span>{visitorProgress.progressPct}%</span>
            </div>
          </div>

          <div className="ogd-level-stats-inline tabular-nums">
            <span>
              <strong>{profile.listSummary?.watching ?? 0}</strong> متابعة
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span>
              <strong>{profile.listSummary?.completed ?? 0}</strong> مكتمل
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span>
              <strong>
                {profile.badgesSummary?.unlocked ?? 2}/{profile.badgesSummary?.total ?? 8}
              </strong>{" "}
              أوسمة مكتسبة
            </span>
          </div>
        </div>
      )}

      {photoLockNotice && (
        <div className="ogd-visitor-inline-note" role="status" aria-live="polite">
          <Lock size={14} />
          <span>{photoLockNotice}</span>
        </div>
      )}

      {photoLightbox && (
        <MediaLightbox
          src={photoLightbox.items[0]?.src ?? null}
          items={photoLightbox.items}
          initialIndex={photoLightbox.initialIndex}
          allowDownload={canInspectPhotos}
          onClose={() => setPhotoLightbox(null)}
        />
      )}
    </div>
  );
}
