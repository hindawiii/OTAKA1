import { Suspense, lazy, useRef, useState } from "react";
import {
  Award,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  Copy,
  Edit3,
  ExternalLink,
  Heart,
  Languages,
  Link2,
  List,
  MapPin,
  ScanEye,
  Settings,
  Sparkles,
  Tv,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { TrackingStatus } from "@/hooks/useUserLists";
import type { DetailedAnimeQuote } from "@/lib/anime-quotes";
import { interpolate, useI18n } from "@/lib/i18n";
import {
  getMediaCropStyle,
  parseProfileTags,
  type MediaFocalCrop,
  type ProfileIdentityDetails,
  type TopFavoritesState,
} from "@/lib/profile-customization";
import type { ProfileProgressSummary, RankAxisTarget } from "@/lib/profile-progress";
import { normalizeHandleSlug } from "@/lib/public-profile";
import { getRelationship, type SocialGraphState, type SocialUserProfile } from "@/lib/social-graph";
import type { LightboxMediaItem } from "../MediaLightbox";
import type { DirFilter } from "../profile/FriendsDirectorySheet";
import ProfileIdentityBlock from "../profile/ProfileIdentityBlock";
import RankMilestoneTrack from "../profile/RankMilestoneTrack";
import TopFavoritesShowcase from "../profile/TopFavoritesShowcase";
import type {
  ProfileAchievementItem,
  ProfileLearningStats,
  ProfileListRowItem,
} from "./dashboard-utils";

const ReferralMatrix = lazy(() => import("../ReferralMatrix"));

export function DashboardProfileSection({
  displayName,
  accountHandle,
  profileShareUrl,
  avatarUrl,
  avatarFocal,
  avatarInitial,
  coverPrimary,
  coverPrimaryFocal,
  coverSecondary,
  coverSecondaryFocal,
  isDualCover,
  isAutoCover,
  autoCoverSlide,
  resolvedBio,
  identity,
  activeStatusLabel,
  activeStatusColor,
  presenceVisibility,
  PresenceIcon,
  presenceText,
  profileCompletenessPercent,
  socialStats,
  profileProgress,
  profileAchievements,
  unlockedBadgesCount,
  profileListRows,
  topFavorites,
  pinnedQuotes,
  learningStats,
  communityMembers,
  socialGraph,
  profileTab,
  copiedToken,
  onSetProfileTab,
  onOpenPrivacy,
  onOpenEditProfile,
  onOpenSelfPreview,
  onOpenProfileActions,
  onOpenFriendsDirectory,
  onSelectFriendProfile,
  onOpenStudioModal,
  onOpenLightbox,
  onOpenCoverLightbox,
  onCopyField,
  onSaveFavorites,
  onOpenQuotesTab,
  onOpenTrackingStatus,
  onRankAxisNavigate,
}: {
  displayName: string;
  accountHandle: string;
  profileShareUrl: string;
  avatarUrl: string | null;
  avatarFocal?: MediaFocalCrop;
  avatarInitial: string;
  coverPrimary: string | null;
  coverPrimaryFocal?: MediaFocalCrop;
  coverSecondary: string | null;
  coverSecondaryFocal?: MediaFocalCrop;
  isDualCover: boolean;
  isAutoCover: boolean;
  autoCoverSlide: 0 | 1;
  resolvedBio: string;
  identity: ProfileIdentityDetails;
  activeStatusLabel: string;
  activeStatusColor: string;
  presenceVisibility: string;
  PresenceIcon: LucideIcon;
  presenceText: string;
  profileCompletenessPercent: number;
  socialStats: { friends: number; followers: number; following: number };
  profileProgress: ProfileProgressSummary;
  profileAchievements: ProfileAchievementItem[];
  unlockedBadgesCount: number;
  profileListRows: ProfileListRowItem[];
  topFavorites: TopFavoritesState;
  pinnedQuotes: DetailedAnimeQuote[];
  learningStats: ProfileLearningStats;
  communityMembers: SocialUserProfile[];
  socialGraph: SocialGraphState;
  profileTab: "overview" | "friends" | "badges";
  copiedToken: "handle" | "link" | "title" | null;
  onSetProfileTab: (tab: "overview" | "friends" | "badges") => void;
  onOpenPrivacy: () => void;
  onOpenEditProfile: () => void;
  onOpenSelfPreview: () => void;
  onOpenProfileActions: () => void;
  onOpenFriendsDirectory: (filter?: DirFilter) => void;
  onSelectFriendProfile: (member: SocialUserProfile) => void;
  onOpenStudioModal: (mode: "avatar" | "cover") => void;
  onOpenLightbox: (payload: { items: LightboxMediaItem[]; initialIndex: number }) => void;
  onOpenCoverLightbox: (preferredIndex?: number) => void;
  onCopyField: (token: "handle" | "link" | "title", text: string) => void;
  onSaveFavorites: (next: TopFavoritesState) => void;
  onOpenQuotesTab: () => void;
  onOpenTrackingStatus: (status: TrackingStatus) => void;
  onRankAxisNavigate: (target: RankAxisTarget) => void;
}) {
  const { dict } = useI18n();
  const dash = dict.dashboard;
  const profileXp = profileProgress.totalXp;
  const otakuRankTitle = profileProgress.rankTitle;
  const [rankExpanded, setRankExpanded] = useState(false);
  const [failedMediaUrls, setFailedMediaUrls] = useState<Record<string, boolean>>({});
  const rankCardRef = useRef<HTMLDivElement>(null);

  const hasValidMediaUrl = (url?: string | null): url is string =>
    Boolean(url && !failedMediaUrls[url]);

  const markMediaFailed = (url?: string | null) => {
    if (!url) return;
    setFailedMediaUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const validAvatarUrl = hasValidMediaUrl(avatarUrl) ? avatarUrl : null;
  const validCoverPrimary = hasValidMediaUrl(coverPrimary) ? coverPrimary : null;
  const validCoverSecondary = hasValidMediaUrl(coverSecondary) ? coverSecondary : null;

  const handleOpenActiveCover = () => {
    if (isAutoCover) {
      const idx = autoCoverSlide === 1 && validCoverSecondary ? 1 : 0;
      onOpenCoverLightbox(validCoverPrimary ? idx : 0);
    } else {
      onOpenCoverLightbox(0);
    }
  };

  return (
    <div className="ogd-profile-layout">
      <div className="ogd-profile-aside">
        <div className="ogd-profile-title-row ogd-animate-in">
          <h2 className="ogd-profile-page-title">{dash.profile.pageTitle}</h2>
        </div>

        <div className="ogd-profile-header ogd-animate-in">
          <div className="ogd-cover-wrap">
            <div
              className={`ogd-profile-banner ${
                isDualCover ? "is-dual" : isAutoCover ? "is-auto" : "is-single"
              }`}
              onClick={handleOpenActiveCover}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenActiveCover();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={dash.profile.coverAria}
            >
              {isAutoCover ? (
                <>
                  <div
                    className={`ogd-banner-pane ogd-auto-layer ${
                      autoCoverSlide === 0 || !validCoverSecondary ? "visible" : ""
                    }`}
                  >
                    {validCoverPrimary && (
                      <img
                        src={validCoverPrimary}
                        alt={interpolate(dash.profile.coverAlt, { name: displayName })}
                        className="ogd-hero-media-img"
                        style={getMediaCropStyle(coverPrimaryFocal)}
                        loading="eager"
                        decoding="async"
                        onError={() => markMediaFailed(validCoverPrimary)}
                      />
                    )}
                  </div>
                  <div
                    className={`ogd-banner-pane ogd-banner-pane--secondary ogd-auto-layer ${
                      autoCoverSlide === 1 && validCoverSecondary ? "visible" : ""
                    }`}
                  >
                    {validCoverSecondary && (
                      <img
                        src={validCoverSecondary}
                        alt={interpolate(dash.profile.coverSecondAlt, { name: displayName })}
                        className="ogd-hero-media-img"
                        style={getMediaCropStyle(coverSecondaryFocal)}
                        loading="eager"
                        decoding="async"
                        onError={() => markMediaFailed(validCoverSecondary)}
                      />
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="ogd-banner-pane">
                    {validCoverPrimary && (
                      <img
                        src={validCoverPrimary}
                        alt={interpolate(dash.profile.coverAlt, { name: displayName })}
                        className="ogd-hero-media-img"
                        style={getMediaCropStyle(coverPrimaryFocal)}
                        loading="eager"
                        decoding="async"
                        onError={() => markMediaFailed(validCoverPrimary)}
                      />
                    )}
                  </div>
                  {isDualCover && (
                    <>
                      <span className="ogd-banner-divider" aria-hidden="true" />
                      <div
                        className="ogd-banner-pane ogd-banner-pane--secondary"
                        onClick={(e) => {
                          if (!validCoverSecondary) return;
                          e.stopPropagation();
                          onOpenCoverLightbox(validCoverPrimary ? 1 : 0);
                        }}
                      >
                        {validCoverSecondary && (
                          <img
                            src={validCoverSecondary}
                            alt={interpolate(dash.profile.coverSecondAlt, { name: displayName })}
                            className="ogd-hero-media-img"
                            style={getMediaCropStyle(coverSecondaryFocal)}
                            loading="eager"
                            decoding="async"
                            onError={() => markMediaFailed(validCoverSecondary)}
                          />
                        )}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>

            <button
              type="button"
              className="ogd-cover-cam-circle"
              onClick={() => onOpenStudioModal("cover")}
              aria-label={dash.profile.changeCoverAria}
              title={dash.profile.changeCoverAria}
            >
              <Camera size={13} />
            </button>
          </div>

          <div className="ogd-profile-hero-body">
            <div className="ogd-avatar-ring-wrap">
              <svg className="ogd-avatar-ring-svg" viewBox="0 0 130 130" aria-hidden="true">
                <circle
                  className="ogd-avatar-ring-track"
                  cx="65"
                  cy="65"
                  r="61"
                  fill="none"
                  strokeWidth="4"
                />
                <circle
                  className="ogd-avatar-ring-fill"
                  cx="65"
                  cy="65"
                  r="61"
                  fill="none"
                  strokeWidth="4"
                  strokeDasharray={2 * Math.PI * 61}
                  strokeDashoffset={2 * Math.PI * 61 * (1 - profileCompletenessPercent / 100)}
                  strokeLinecap="round"
                />
              </svg>

              <div
                className="ogd-avatar-large"
                onClick={() => {
                  if (validAvatarUrl) {
                    onOpenLightbox({
                      items: [
                        {
                          src: validAvatarUrl,
                          alt: interpolate(dash.profile.avatarAlt, { name: displayName }),
                          label: dash.profile.avatarLabel,
                        },
                      ],
                      initialIndex: 0,
                    });
                  } else {
                    onOpenStudioModal("avatar");
                  }
                }}
              >
                {validAvatarUrl ? (
                  <img
                    src={validAvatarUrl}
                    alt={interpolate(dash.profile.avatarAlt, { name: displayName })}
                    className="ogd-hero-media-img ogd-hero-avatar-img"
                    style={getMediaCropStyle(avatarFocal)}
                    loading="eager"
                    decoding="async"
                    onError={() => markMediaFailed(validAvatarUrl)}
                  />
                ) : (
                  avatarInitial
                )}
              </div>

              <button
                type="button"
                className="ogd-avatar-cam-btn"
                onClick={() => onOpenStudioModal("avatar")}
                aria-label={dash.profile.changeAvatarAria}
              >
                <Camera size={13} />
              </button>
            </div>

            <div className="ogd-profile-name">{displayName}</div>

            <div className="ogd-profile-handle">
              <span
                className="ogd-status-dot"
                style={{
                  background: activeStatusColor,
                  boxShadow: `0 0 8px ${activeStatusColor}`,
                }}
                aria-hidden="true"
              />
              <span>{activeStatusLabel}</span>
              <span>·</span>
              <span dir="ltr">{accountHandle}</span>
              <button
                type="button"
                className="ogd-copy-inline-btn"
                onClick={() => onCopyField("handle", accountHandle)}
                aria-label={dash.profile.copyHandleAria}
              >
                {copiedToken === "handle" ? <Check size={12} /> : <Copy size={12} />}
              </button>
              <span className="ogd-cap-dot" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                className="ogd-privacy-capsule"
                data-visibility={presenceVisibility}
                onClick={onOpenPrivacy}
                aria-label={dash.profile.presenceAria}
              >
                <PresenceIcon size={12} />
                <span>
                  {interpolate(dash.profile.presencePrefix, {
                    label: presenceText,
                  })}
                </span>
                <ChevronDown size={11} className="ogd-privacy-chev" aria-hidden="true" />
              </button>
            </div>

            <ProfileIdentityBlock
              title={identity.title}
              bio={resolvedBio}
              copiedTitle={copiedToken === "title"}
              copyTitleAria={dash.profile.copyTitleAria}
              onCopyTitle={() => onCopyField("title", identity.title)}
              showMoreLabel={dash.profile.showMoreBio}
              showLessLabel={dash.profile.showLessBio}
            />

            <div className="ogd-social-capsule-bar otk-scroll-rail tabular-nums">
              <button
                type="button"
                className="ogd-social-cap-item"
                onClick={() => onOpenFriendsDirectory("friends")}
              >
                <strong>{socialStats.friends}</strong> {dash.profile.friendsCountLabel}
              </button>
              <span className="ogd-cap-dot" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                className="ogd-social-cap-item"
                onClick={() => onOpenFriendsDirectory("followers")}
              >
                <strong>{socialStats.followers}</strong> {dash.profile.followersCountLabel}
              </button>
              <span className="ogd-cap-dot" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                className="ogd-social-cap-item"
                onClick={() => onOpenFriendsDirectory("following")}
              >
                <strong>{socialStats.following}</strong> {dash.profile.followingCountLabel}
              </button>
              <span className="ogd-cap-dot" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                className="ogd-social-cap-item ogd-social-cap-xp"
                aria-label={dash.profile.xpStatsAria}
                onClick={() => {
                  setRankExpanded(true);
                  window.requestAnimationFrame(() => {
                    rankCardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                  });
                }}
              >
                <strong>{profileXp}</strong> XP
              </button>
            </div>

            <div className="ogd-fb-cta-row">
              <button type="button" className="ogd-fb-cta-primary" onClick={onOpenEditProfile}>
                <Edit3 size={15} />
                <span>{dash.profile.editProfile}</span>
              </button>
              <button
                type="button"
                className="ogd-fb-cta-secondary"
                onClick={onOpenSelfPreview}
                aria-label={dash.profile.previewAsVisitorAria}
                title={dash.publicProfile.previewTitle}
              >
                <ScanEye size={16} />
                <span>{dash.profile.previewLabel}</span>
              </button>
              <button
                type="button"
                className="ogd-fb-cta-more"
                onClick={onOpenProfileActions}
                aria-label={dash.profile.moreOptionsAria}
                title={dash.profile.moreOptionsTitle}
              >
                <Settings size={17} strokeWidth={2.1} />
              </button>
            </div>
          </div>
        </div>

        <div
          id="ogd-rank-card"
          ref={rankCardRef}
          className="ogd-level-progress-card ogd-animate-in ogd-delay-1"
        >
          <div className="ogd-level-top">
            <div>
              <span className="ogd-level-kicker">{dash.profile.rankCardKicker}</span>
              <strong className="ogd-level-rank">{otakuRankTitle}</strong>
            </div>
            <span className="ogd-level-xp-readout tabular-nums">{profileXp} XP</span>
          </div>

          <div className="ogd-level-bar-wrap">
            <RankMilestoneTrack
              progressPct={profileProgress.progressPct}
              isMaxTier={profileProgress.isMaxTier}
              ariaLabel={dash.profile.rankCardKicker}
            />
            <div className="ogd-level-bar-meta tabular-nums">
              <span>
                {profileProgress.isMaxTier
                  ? dash.profile.maxTierReached
                  : interpolate(dash.profile.nextRankMeta, {
                      title: profileProgress.nextRankTitle ?? "",
                      target: profileProgress.nextRankTarget,
                    })}
              </span>
              <span>
                {profileProgress.isMaxTier
                  ? "100%"
                  : interpolate(dash.profile.remainingMeta, {
                      remaining: profileProgress.xpRemaining,
                      pct: profileProgress.progressPct,
                    })}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="ogd-level-toggle-btn"
            aria-expanded={rankExpanded}
            aria-controls="ogd-rank-accordion-panel"
            onClick={() => setRankExpanded((prev) => !prev)}
          >
            <span className="ogd-level-toggle-copy">
              <span className="ogd-level-toggle-title">
                {rankExpanded ? dash.profile.rankCollapseDetails : dash.profile.rankExpandDetails}
              </span>
              {!rankExpanded && (
                <small className="ogd-level-toggle-sub">
                  {interpolate(dash.profile.rankNextStepHint, {
                    label: profileProgress.nextAction.label,
                  })}
                </small>
              )}
            </span>
            <ChevronDown
              size={16}
              className={`ogd-level-toggle-chev ${rankExpanded ? "is-open" : ""}`}
              aria-hidden="true"
            />
          </button>

          <div
            id="ogd-rank-accordion-panel"
            className="ogd-level-accordion"
            data-open={rankExpanded ? "true" : "false"}
            aria-hidden={!rankExpanded}
          >
            <div className="ogd-level-accordion-inner">
              <div className="ogd-level-axes">
                {profileProgress.axes.map((axis) => {
                  const AxisIcon =
                    axis.id === "anime"
                      ? Tv
                      : axis.id === "games"
                        ? Zap
                        : axis.id === "room"
                          ? Languages
                          : Award;
                  return (
                    <button
                      key={axis.id}
                      type="button"
                      tabIndex={rankExpanded ? 0 : -1}
                      className="ogd-level-axis-btn"
                      onClick={() => onRankAxisNavigate(axis.id)}
                    >
                      <div className="ogd-level-axis-head">
                        <span className="ogd-level-axis-label">
                          <AxisIcon size={14} />
                          <span>{axis.label}</span>
                        </span>
                        <strong className="ogd-level-axis-xp tabular-nums">
                          +{axis.xpEarned} XP
                        </strong>
                      </div>
                      <small className="ogd-level-axis-sub tabular-nums">{axis.summary}</small>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                tabIndex={rankExpanded ? 0 : -1}
                className="ogd-level-next-cta"
                onClick={() => onRankAxisNavigate(profileProgress.nextAction.target)}
              >
                <span>{profileProgress.nextAction.label}</span>
                <ChevronLeft size={15} className="ogd-rtl-flip" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="ogd-profile-body">
        <div
          className="ogd-fb-tabs otk-scroll-rail"
          role="tablist"
          aria-label={dash.profile.tabsAria}
        >
          <button
            type="button"
            role="tab"
            aria-selected={profileTab === "overview"}
            className={`ogd-fb-tab ${profileTab === "overview" ? "active" : ""}`}
            onClick={() => onSetProfileTab("overview")}
          >
            {dash.profile.tabOverview}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={profileTab === "friends"}
            className={`ogd-fb-tab ${profileTab === "friends" ? "active" : ""}`}
            onClick={() => onSetProfileTab("friends")}
          >
            {interpolate(dash.profile.tabFriends, { count: socialStats.friends })}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={profileTab === "badges"}
            className={`ogd-fb-tab ${profileTab === "badges" ? "active" : ""}`}
            onClick={() => onSetProfileTab("badges")}
          >
            {dash.profile.tabBadges}
          </button>
        </div>

        {profileTab === "overview" && (
          <>
            <div className="ogd-details-card ogd-animate-in">
              <div className="ogd-details-head">
                <h3>{dash.profile.detailsTitle}</h3>
              </div>

              <div className="ogd-details-list">
                <div className="ogd-details-row">
                  <span className="ogd-details-ico">
                    <Award size={16} />
                  </span>
                  <div className="ogd-details-row-copy">
                    <span className="ogd-details-row-label">{dash.profile.rankLabel}</span>
                    <strong className="ogd-details-row-value">
                      {otakuRankTitle} · <span className="tabular-nums">{profileXp} XP</span>
                    </strong>
                  </div>
                </div>
                {identity.title &&
                  (() => {
                    const titleTags = parseProfileTags(identity.title);
                    return (
                      <div className="ogd-details-row">
                        <span className="ogd-details-ico">
                          <Briefcase size={16} />
                        </span>
                        <div className="ogd-details-row-copy">
                          <span className="ogd-details-row-label">
                            {dash.profile.titleSpecialtyLabel}
                          </span>
                          {titleTags.length > 1 ? (
                            <div className="ogd-detail-tags">
                              {titleTags.map((tag) => (
                                <span key={`title-${tag}`} className="ogd-detail-tag">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <strong className="ogd-details-row-value">{identity.title}</strong>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                <div className="ogd-details-row">
                  <span className="ogd-details-ico">
                    <Heart size={16} />
                  </span>
                  <div className="ogd-details-row-copy">
                    <span className="ogd-details-row-label">{dash.profile.socialStatusLabel}</span>
                    <strong className="ogd-details-row-value">{activeStatusLabel}</strong>
                  </div>
                </div>
                <div className="ogd-details-row">
                  <span className="ogd-details-ico">
                    <Languages size={16} />
                  </span>
                  <div className="ogd-details-row-copy">
                    <span className="ogd-details-row-label">{dash.profile.languagesLabel}</span>
                    {(() => {
                      const langTags = parseProfileTags(identity.languages);
                      return langTags.length > 0 ? (
                        <div className="ogd-detail-tags">
                          {langTags.map((tag) => (
                            <span key={`lang-${tag}`} className="ogd-detail-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <strong className="ogd-details-row-value">
                          {dash.profile.defaultArabicTag}
                        </strong>
                      );
                    })()}
                  </div>
                </div>
                <div className="ogd-details-row">
                  <span className="ogd-details-ico">
                    <Sparkles size={16} />
                  </span>
                  <div className="ogd-details-row-copy">
                    <span className="ogd-details-row-label">{dash.profile.interestsLabel}</span>
                    {(() => {
                      const interestTags = parseProfileTags(identity.interests);
                      return interestTags.length > 0 ? (
                        <div className="ogd-detail-tags">
                          {interestTags.map((tag) => (
                            <span key={`int-${tag}`} className="ogd-detail-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <strong className="ogd-details-row-value">{identity.interests}</strong>
                      );
                    })()}
                  </div>
                </div>
                {identity.city &&
                  (() => {
                    const cityTags = parseProfileTags(identity.city);
                    return (
                      <div className="ogd-details-row">
                        <span className="ogd-details-ico">
                          <MapPin size={16} />
                        </span>
                        <div className="ogd-details-row-copy">
                          <span className="ogd-details-row-label">
                            {dash.profile.cityClubLabel}
                          </span>
                          {cityTags.length > 1 ? (
                            <div className="ogd-detail-tags">
                              {cityTags.map((tag) => (
                                <span key={`city-${tag}`} className="ogd-detail-tag">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <strong className="ogd-details-row-value">{identity.city}</strong>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                <div className="ogd-details-row">
                  <span className="ogd-details-ico">
                    <Link2 size={16} />
                  </span>
                  <div className="ogd-details-row-copy">
                    <span className="ogd-details-row-label">{dash.profile.profileLinkLabel}</span>
                    <Link
                      to="/u/$handle"
                      params={{ handle: normalizeHandleSlug(accountHandle) }}
                      className="ogd-details-link-text ogd-details-link-anchor"
                      dir="ltr"
                    >
                      {profileShareUrl}
                    </Link>
                  </div>
                  <Link
                    to="/u/$handle"
                    params={{ handle: normalizeHandleSlug(accountHandle) }}
                    className="ogd-copy-inline-btn"
                    aria-label={dash.profile.openPublicPage}
                    title={dash.profile.openPublicPage}
                  >
                    <ExternalLink size={13} />
                  </Link>
                  <button
                    type="button"
                    className="ogd-copy-inline-btn"
                    onClick={() => onCopyField("link", profileShareUrl)}
                    aria-label={dash.profile.copyProfileLinkAria}
                  >
                    {copiedToken === "link" ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>
              </div>
            </div>

            <TopFavoritesShowcase
              favorites={topFavorites}
              pinnedQuotes={pinnedQuotes}
              learningStats={learningStats}
              onSaveFavorites={onSaveFavorites}
              onOpenQuotesTab={onOpenQuotesTab}
            />
          </>
        )}

        {profileTab === "friends" && (
          <div className="ogd-friends-section ogd-animate-in">
            <div className="ogd-details-head">
              <h3>
                <Users size={18} color="var(--otk-accent, #4ecdc4)" /> {dash.profile.friendsHeading}
              </h3>
              <button
                type="button"
                className="ogd-details-see-all"
                onClick={() => onOpenFriendsDirectory("all")}
              >
                {dash.profile.seeAll}
              </button>
            </div>

            <div className="ogd-fb-friends-grid">
              {communityMembers.map((member) => {
                const rel = getRelationship(socialGraph, member.id);
                const initial = member.name.trim()[0]?.toUpperCase() || dict.common.fallbackInitial;
                return (
                  <button
                    key={member.id}
                    type="button"
                    className="ogd-friend-tile"
                    onClick={() => onSelectFriendProfile(member)}
                  >
                    <div className="ogd-friend-tile-av-wrap">
                      <div
                        className="ogd-friend-tile-av"
                        style={
                          member.avatar
                            ? {
                                backgroundImage: `url(${member.avatar})`,
                                color: "transparent",
                              }
                            : { background: member.color }
                        }
                      >
                        {!member.avatar && initial}
                      </div>
                      {member.online && <span className="ogd-friend-online-dot" />}
                    </div>
                    <div className="ogd-friend-tile-copy">
                      <strong className="ogd-friend-tile-name">{member.name}</strong>
                      <small className="ogd-friend-tile-sub">
                        {rel.friendship === "friends"
                          ? dash.profile.statusFriend
                          : rel.friendship === "pending_sent"
                            ? dash.profile.statusPending
                            : member.mutualFriends > 0
                              ? interpolate(dash.profile.mutualFriends, {
                                  count: member.mutualFriends,
                                })
                              : member.title}
                      </small>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {profileTab === "badges" && (
          <>
            <div className="ogd-badges-section ogd-animate-in">
              <h3>
                <Award size={18} color="var(--otk-gold, #fbbf24)" /> {dash.profile.badgesHeading}
                <span className="ogd-badges-summary tabular-nums">
                  {interpolate(dash.profile.unlockedCount, { count: unlockedBadgesCount })}
                </span>
              </h3>
              <div className="ogd-badges-grid">
                {profileAchievements.map((b) => {
                  const BadgeIcon = b.Icon;
                  return (
                    <div
                      key={b.id}
                      className={`ogd-badge-item ${b.tier} ${b.unlocked ? "unlocked" : "locked"}`}
                      title={b.hint}
                    >
                      <span className="ogd-badge-ico" aria-hidden="true">
                        <BadgeIcon size={20} strokeWidth={2} />
                      </span>
                      <strong>{b.title}</strong>
                      <small>{b.unlocked ? dash.profile.unlockedLabel : b.hint}</small>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ogd-lists-section ogd-animate-in ogd-delay-1">
              <h3>
                <List size={18} color="var(--otk-coral, #ff6b6b)" /> {dash.profile.listsHeading}
              </h3>
              <div className="ogd-lists-group">
                {profileListRows.map((row) => {
                  const RowIcon = row.Icon;
                  return (
                    <button
                      key={row.status}
                      type="button"
                      className="ogd-list-row"
                      onClick={() => onOpenTrackingStatus(row.status)}
                    >
                      <div className="ogd-list-icon" style={{ background: row.bg }}>
                        <RowIcon size={18} color="#fff" />
                      </div>
                      <div className="ogd-list-info">
                        <div className="ogd-list-title">{row.title}</div>
                        <div className="ogd-list-count tabular-nums">
                          {interpolate(dash.profile.itemsCount, { count: row.count })}
                        </div>
                      </div>
                      <div className="ogd-list-arrow">
                        <ChevronLeft size={16} className="ogd-rtl-flip" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <Suspense fallback={null}>
              <ReferralMatrix invited={0} />
            </Suspense>
          </>
        )}
      </div>
    </div>
  );
}
