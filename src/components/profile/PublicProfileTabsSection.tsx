import type { RefObject } from "react";
import { Link } from "@tanstack/react-router";
import {
  Award,
  Briefcase,
  Check,
  Compass,
  Copy,
  Gamepad2,
  Heart,
  Languages,
  Link2,
  Lock,
  MapPin,
  Tv,
  UserCheck,
} from "lucide-react";
import { interpolate, useI18n } from "../../lib/i18n";
import { getAdaptiveChipTier, parseProfileTags } from "../../lib/profile-customization";
import { normalizeHandleSlug } from "../../lib/public-profile";
import { localizeSocialMember, type SocialUserProfile } from "../../lib/social-graph";
import RankMilestoneTrack from "./RankMilestoneTrack";
import { PinnedQuotesCarousel } from "./TopFavoritesShowcase";

export function PublicProfileTabsSection({
  tabsSectionRef,
  profile,
  shareUrl,
  copiedField,
  subTab,
  networkFocus,
  followerDelta,
  canSeePresenceLocation,
  isSelfPreview,
  presenceScopeLabel,
  previewFriends,
  progressPct,
  onSetSubTab,
  onSetNetworkFocus,
  onOpenPrivacy,
  onCopyLink,
  onNavigateClose,
}: {
  tabsSectionRef: RefObject<HTMLDivElement | null>;
  profile: SocialUserProfile;
  shareUrl: string;
  copiedField: "handle" | "link" | null;
  subTab: "overview" | "friends" | "badges";
  networkFocus: "friends" | "followers" | "following";
  followerDelta: number;
  canSeePresenceLocation: boolean;
  isSelfPreview: boolean;
  presenceScopeLabel: string;
  previewFriends: SocialUserProfile[];
  progressPct: number;
  onSetSubTab: (tab: "overview" | "friends" | "badges") => void;
  onSetNetworkFocus: (focus: "friends" | "followers" | "following") => void;
  onOpenPrivacy?: () => void;
  onCopyLink: () => void;
  onNavigateClose?: () => void;
}) {
  const { locale, dict } = useI18n();
  const pp = dict.dashboard.publicProfile;
  const pr = dict.dashboard.profile;
  const tf = dict.dashboard.topFavorites;
  const pinnedQuotes = profile.pinnedQuotes ?? [];

  return (
    <>
      <div
        ref={tabsSectionRef}
        className="ogd-fb-tabs otk-fit-tabs"
        role="tablist"
        aria-label={pp.memberTabsAria}
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "overview"}
          className={`ogd-fb-tab ${subTab === "overview" ? "active" : ""}`}
          onClick={() => onSetSubTab("overview")}
        >
          {pr.tabOverview}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "friends"}
          className={`ogd-fb-tab ${subTab === "friends" ? "active" : ""}`}
          onClick={() => onSetSubTab("friends")}
        >
          {interpolate(pr.tabFriends, { count: profile.friendsCount })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "badges"}
          className={`ogd-fb-tab ${subTab === "badges" ? "active" : ""}`}
          onClick={() => onSetSubTab("badges")}
        >
          {pr.tabBadges}
        </button>
      </div>

      {subTab === "overview" && (
        <>
          <div className="ogd-details-card">
            <div className="ogd-details-head">
              <h3>{pr.detailsTitle}</h3>
            </div>

            <div className="ogd-details-list">
              <div className="ogd-details-row">
                <span className="ogd-details-ico">
                  <Award size={16} />
                </span>
                <div className="ogd-details-row-copy">
                  <span className="ogd-details-row-label">{pr.rankLabel}</span>
                  <span className="ogd-details-row-value">
                    {profile.rankTitle || pp.defaultRank} ·{" "}
                    <span className="tabular-nums">{profile.xp} XP</span>
                  </span>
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
                        <span className="ogd-details-row-label">{pr.titleSpecialtyLabel}</span>
                        {titleTags.length > 1 ? (
                          <div className="ogd-detail-tags">
                            {titleTags.map((tag) => (
                              <span key={`pub-title-${tag}`} className="ogd-detail-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="ogd-details-row-value">{profile.title}</span>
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
                    <span className="ogd-details-row-label">{pr.socialStatusLabel}</span>
                    <span className="ogd-details-row-value">{profile.socialStatusLabel}</span>
                  </div>
                </div>
              )}

              <div className="ogd-details-row">
                <span className="ogd-details-ico">
                  <Languages size={16} />
                </span>
                <div className="ogd-details-row-copy">
                  <span className="ogd-details-row-label">{pr.languagesLabel}</span>
                  {profile.languages.length > 0 ? (
                    <div className="ogd-detail-tags">
                      {profile.languages.map((lang) => (
                        <span key={`pub-lang-${lang}`} className="ogd-detail-tag">
                          {lang}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="ogd-details-row-value">{pr.defaultArabicTag}</span>
                  )}
                </div>
              </div>

              {profile.interests &&
                (() => {
                  const interestTags = parseProfileTags(profile.interests);
                  return (
                    <div className="ogd-details-row">
                      <span className="ogd-details-ico">
                        <Compass size={16} />
                      </span>
                      <div className="ogd-details-row-copy">
                        <span className="ogd-details-row-label">{pr.interestsLabel}</span>
                        {interestTags.length > 0 ? (
                          <div className="ogd-detail-tags">
                            {interestTags.map((tag) => (
                              <span key={`pub-int-${tag}`} className="ogd-detail-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="ogd-details-row-value">{profile.interests}</span>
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
                        <span className="ogd-details-row-label">{pr.cityClubLabel}</span>
                        {cityTags.length > 1 ? (
                          <div className="ogd-detail-tags">
                            {cityTags.map((tag) => (
                              <span key={`pub-city-${tag}`} className="ogd-detail-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="ogd-details-row-value">{profile.city}</span>
                        )}
                      </div>
                    </div>
                  );
                })()}

              {isSelfPreview && !canSeePresenceLocation && (
                <div className="ogd-visitor-inline-note">
                  <Lock size={14} />
                  <span>{interpolate(pp.hiddenLocationNote, { scope: presenceScopeLabel })}</span>
                  {onOpenPrivacy && (
                    <button type="button" onClick={onOpenPrivacy}>
                      {pp.editLink}
                    </button>
                  )}
                </div>
              )}

              <div className="ogd-details-row">
                <span className="ogd-details-ico">
                  <Link2 size={16} />
                </span>
                <div className="ogd-details-row-copy">
                  <span className="ogd-details-row-label">{pr.profileLinkLabel}</span>
                  <span className="ogd-details-link-text" dir="ltr">
                    {shareUrl}
                  </span>
                </div>
                <button
                  type="button"
                  className="ogd-copy-inline-btn"
                  onClick={onCopyLink}
                  aria-label={pp.copyLinkAria}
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
                <span>{tf.bestAnime}</span>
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
                <span>{tf.bestCharacters}</span>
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

            <div className="ogd-top3-card">
              <div className="ogd-top3-title">
                <Gamepad2 size={15} />
                <span>{tf.bestGames}</span>
                <span className="ogd-fav-mini-count tabular-nums">{profile.topGames.length}</span>
              </div>
              {profile.topGames.length === 0 ? (
                <p className="ogd-fav-empty-hint">{tf.emptyGamesHint}</p>
              ) : (
                <ul className="ogd-fav-flow">
                  {profile.topGames.map((gameTitle, idx) => (
                    <li
                      key={`vis-gm-${gameTitle}-${idx}`}
                      className={`ogd-fav-chip ${getAdaptiveChipTier(gameTitle)}`}
                    >
                      <span className="ogd-top3-rank tabular-nums">#{idx + 1}</span>
                      <span className="ogd-fav-chip-name">{gameTitle}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <PinnedQuotesCarousel pinnedQuotes={pinnedQuotes} readOnly />
        </>
      )}

      {subTab === "friends" && (
        <div className="ogd-details-card">
          <div className="ogd-details-head">
            <h3>{pp.friendsNetworkTitle}</h3>
            <span className="ogd-fav-mini-count tabular-nums">
              {networkFocus === "followers"
                ? `${profile.followersCount + followerDelta} ${pr.followersCountLabel}`
                : networkFocus === "following"
                  ? `${profile.followingCount} ${pr.followingCountLabel}`
                  : `${profile.friendsCount} ${pr.friendsCountLabel}`}
            </span>
          </div>

          <div className="ogd-dir-filter-row ogd-network-filter-row otk-fit-tabs">
            <button
              type="button"
              className={`ogd-dir-filter-btn ${networkFocus === "friends" ? "active" : ""}`}
              onClick={() => onSetNetworkFocus("friends")}
            >
              <span>{pp.networkTabFriends}</span>
              <span className="ogd-dir-filter-count tabular-nums">{profile.friendsCount}</span>
            </button>
            <button
              type="button"
              className={`ogd-dir-filter-btn ${networkFocus === "followers" ? "active" : ""}`}
              onClick={() => onSetNetworkFocus("followers")}
            >
              <span>{pp.networkTabFollowers}</span>
              <span className="ogd-dir-filter-count tabular-nums">
                {profile.followersCount + followerDelta}
              </span>
            </button>
            <button
              type="button"
              className={`ogd-dir-filter-btn ${networkFocus === "following" ? "active" : ""}`}
              onClick={() => onSetNetworkFocus("following")}
            >
              <span>{pp.networkTabFollowing}</span>
              <span className="ogd-dir-filter-count tabular-nums">{profile.followingCount}</span>
            </button>
          </div>

          {networkFocus === "followers" ? (
            <p className="ogd-visitor-tab-note">
              {interpolate(pp.followersNetworkSummary, {
                name: profile.name,
                followers: profile.followersCount + followerDelta,
              })}
            </p>
          ) : networkFocus === "following" ? (
            <p className="ogd-visitor-tab-note">
              {interpolate(pp.followingNetworkSummary, {
                name: profile.name,
                following: profile.followingCount,
              })}
            </p>
          ) : isSelfPreview && previewFriends.length > 0 ? (
            <div className="ogd-fb-friends-grid">
              {previewFriends.map((rawFriend) => {
                const friend = localizeSocialMember(rawFriend, locale);
                const fInitial =
                  friend.name.trim()[0]?.toUpperCase() || dict.common.fallbackInitial;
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
                ? interpolate(pp.mutualFriendsSummary, {
                    mutual: profile.mutualFriends,
                    total: profile.friendsCount,
                  })
                : interpolate(pp.networkSummary, {
                    name: profile.name,
                    friends: profile.friendsCount,
                    followers: profile.followersCount,
                  })}
            </p>
          )}
        </div>
      )}

      {subTab === "badges" && (
        <div className="ogd-level-progress-card">
          <div className="ogd-level-top">
            <div>
              <span className="ogd-level-kicker">{pp.memberActivityTitle}</span>
              <strong className="ogd-level-rank">
                {profile.rankTitle || pp.defaultMemberRank}
              </strong>
            </div>
            <span className="ogd-level-xp-readout tabular-nums">{profile.xp} XP</span>
          </div>

          <div className="ogd-level-bar-wrap">
            <RankMilestoneTrack
              progressPct={progressPct}
              isMaxTier={progressPct >= 100}
              ariaLabel={pp.memberActivityTitle}
            />
            <div className="ogd-level-bar-meta tabular-nums">
              <span>{profile.rankTitle || pp.defaultMemberRank}</span>
              <span>{progressPct}%</span>
            </div>
          </div>

          <div className="ogd-level-stats-inline tabular-nums">
            <span>
              <strong>{profile.listSummary?.watching ?? 0}</strong> {pp.watchingStat}
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span>
              <strong>{profile.listSummary?.completed ?? 0}</strong> {pp.completedStat}
            </span>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <span>
              <strong>
                {profile.badgesSummary?.unlocked ?? 2}/{profile.badgesSummary?.total ?? 8}
              </strong>{" "}
              {pp.badgesEarnedStat}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
