import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Film,
  Gamepad2,
  Quote,
  Tv,
  UserCheck,
  X,
} from "lucide-react";
import {
  getAdaptiveChipTier,
  getPopularCharPresets,
  POPULAR_ANIME_PRESETS,
  POPULAR_GAME_PRESETS,
  type TopFavoritesState,
} from "../../lib/profile-customization";
import { localizeAnimeQuote, type DetailedAnimeQuote } from "../../lib/anime-quotes";
import { interpolate, useI18n } from "../../lib/i18n";
import SmartTagInput from "./SmartTagInput";

type TopFavoritesShowcaseProps = {
  favorites: TopFavoritesState;
  pinnedQuotes: DetailedAnimeQuote[];
  learningStats: { practicedTotal: number; learningXp: number };
  onSaveFavorites?: (next: TopFavoritesState) => void;
  onOpenQuotesTab?: () => void;
  readOnly?: boolean;
};

export function PinnedQuotesCarousel({
  pinnedQuotes,
  onOpenQuotesTab,
  readOnly = false,
}: {
  pinnedQuotes: DetailedAnimeQuote[];
  onOpenQuotesTab?: () => void;
  readOnly?: boolean;
}) {
  const { locale, dict } = useI18n();
  const tf = dict.dashboard.topFavorites;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    setActiveSlide(0);
    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }
  }, [pinnedQuotes.length]);

  const scrollToSlide = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const bounded = Math.max(0, Math.min(pinnedQuotes.length - 1, idx));
    const slide = track.children.item(bounded) as HTMLElement | null;
    if (slide) {
      slide.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    setActiveSlide(bounded);
  };

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track || pinnedQuotes.length <= 1) return;
    const children = Array.from(track.children) as HTMLElement[];
    const trackRect = track.getBoundingClientRect();
    const center = trackRect.left + trackRect.width / 2;
    let bestIdx = 0;
    let bestDist = Number.POSITIVE_INFINITY;
    children.forEach((child, i) => {
      const r = child.getBoundingClientRect();
      const childCenter = r.left + r.width / 2;
      const dist = Math.abs(childCenter - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    });
    setActiveSlide(bestIdx);
  };

  return (
    <div className="ogd-pinned-quote-card">
      <div className="ogd-pinned-quote-head">
        <div className="ogd-pinned-quote-label">
          <Quote size={15} />
          <span>{tf.pinnedLabel}</span>
          {pinnedQuotes.length > 0 && (
            <span className="ogd-quote-count-pill tabular-nums">{pinnedQuotes.length}</span>
          )}
        </div>
      </div>

      {pinnedQuotes.length > 0 ? (
        <div
          ref={trackRef}
          className="ogd-quotes-carousel"
          onScroll={handleTrackScroll}
          role="region"
          aria-label={tf.quotesRegionAria}
        >
          {pinnedQuotes.map((rawQuote) => {
            const quote = localizeAnimeQuote(rawQuote, locale);
            return (
              <article key={quote.id} className="ogd-quote-slide">
                <svg
                  className="ogd-quote-watermark"
                  viewBox="0 0 64 48"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M26.5 6C14.8 9.2 8 17.6 8 29.4 8 38.2 13.6 43 20.6 43c6.2 0 10.9-4.5 10.9-10.4 0-5.7-4.3-10-10-10-1.6 0-3.1.3-4.3.9 1.2-5.7 5-10 11.1-12.5L26.5 6zm29 0C43.8 9.2 37 17.6 37 29.4 37 38.2 42.6 43 49.6 43c6.2 0 10.9-4.5 10.9-10.4 0-5.7-4.3-10-10-10-1.6 0-3.1.3-4.3.9 1.2-5.7 5-10 11.1-12.5L55.5 6z" />
                </svg>
                <div className="ogd-pinned-quote-body">
                  <blockquote className="ogd-pinned-quote-text" dir="auto">
                    {quote.quote}
                  </blockquote>
                  {quote.quoteJp && (
                    <p className="ogd-pinned-quote-jp" lang="ja" dir="ltr">
                      {quote.quoteJp}
                    </p>
                  )}
                  <div className="ogd-pinned-quote-meta">
                    <span>
                      <span className="ogd-quote-meta-label">{tf.speakerPrefix}</span>{" "}
                      {quote.speaker}
                    </span>
                    <span>
                      <span className="ogd-quote-meta-label">{tf.recipientPrefix}</span>{" "}
                      {quote.recipient}
                    </span>
                    <span>
                      <span className="ogd-quote-meta-label">{tf.workPrefix}</span> {quote.anime} ·{" "}
                      {quote.episode}
                    </span>
                    <span>
                      <span className="ogd-quote-meta-label">{tf.arcPrefix}</span> {quote.arc}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="ogd-pinned-quote-empty">
          <p>{readOnly ? tf.emptyReadOnly : tf.emptyOwner}</p>
        </div>
      )}

      {(pinnedQuotes.length > 1 || (!readOnly && onOpenQuotesTab)) && (
        <div className="ogd-quote-footer">
          {pinnedQuotes.length > 1 ? (
            <div className="ogd-quote-nav-group" role="group" aria-label={tf.navAria}>
              <button
                type="button"
                className="ogd-quote-nav-btn"
                disabled={activeSlide === 0}
                onClick={() => scrollToSlide(activeSlide - 1)}
                aria-label={tf.prevQuoteAria}
              >
                <ChevronRight size={15} className="ogd-rtl-flip" aria-hidden="true" />
              </button>
              <div className="ogd-quote-dots" role="tablist" aria-label={tf.dotsAria}>
                {pinnedQuotes.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    role="tab"
                    aria-selected={activeSlide === idx}
                    aria-label={interpolate(tf.quoteIndexAria, { index: idx + 1 })}
                    className={`ogd-quote-dot ${activeSlide === idx ? "active" : ""}`}
                    onClick={() => scrollToSlide(idx)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="ogd-quote-nav-btn"
                disabled={activeSlide >= pinnedQuotes.length - 1}
                onClick={() => scrollToSlide(activeSlide + 1)}
                aria-label={tf.nextQuoteAria}
              >
                <ChevronLeft size={15} className="ogd-rtl-flip" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <span aria-hidden="true" />
          )}

          {!readOnly && onOpenQuotesTab && (
            <button type="button" className="ogd-pinned-quote-change" onClick={onOpenQuotesTab}>
              <Film size={14} aria-hidden="true" />
              <span>{tf.exploreQuotes}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function TopFavoritesShowcase({
  favorites,
  pinnedQuotes,
  learningStats,
  onSaveFavorites,
  onOpenQuotesTab,
  readOnly = false,
}: TopFavoritesShowcaseProps) {
  const { locale, dict } = useI18n();
  const tf = dict.dashboard.topFavorites;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<TopFavoritesState>(favorites);

  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditing(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing]);

  const openEditor = () => {
    if (readOnly) return;
    setDraft({
      anime: [...favorites.anime],
      characters: [...favorites.characters],
      games: [...favorites.games],
    });
    setEditing(true);
  };

  const handleSave = () => {
    if (!onSaveFavorites) return;
    onSaveFavorites({
      anime: draft.anime.map((s) => s.trim()).filter(Boolean),
      characters: draft.characters.map((s) => s.trim()).filter(Boolean),
      games: draft.games.map((s) => s.trim()).filter(Boolean),
    });
    setEditing(false);
  };

  const editorModal =
    editing && !readOnly ? (
      <div
        className="ogd-fullscreen-modal"
        role="dialog"
        aria-modal="true"
        aria-label={tf.editorModalAria}
      >
        <div className="ogd-fs-head">
          <div className="ogd-fs-title">
            <Bookmark size={19} />
            <h3>{tf.editorTitle}</h3>
          </div>
          <button
            type="button"
            className="ogd-fs-close"
            onClick={() => setEditing(false)}
            aria-label={dict.common.close}
          >
            <X size={19} />
          </button>
        </div>

        <div className="ogd-fs-body">
          {/* Anime Unlimited Section */}
          <div className="ogd-top3-edit-group">
            <div className="ogd-fav-edit-head">
              <label className="ogd-studio-label">{tf.bestAnime}</label>
              <span className="ogd-fav-count-badge tabular-nums">
                {interpolate(tf.addedCount, { count: draft.anime.length })}
              </span>
            </div>

            <SmartTagInput
              ordered
              tags={draft.anime}
              onTagsChange={(next) => setDraft((prev) => ({ ...prev, anime: next }))}
              presets={POPULAR_ANIME_PRESETS}
              placeholder={tf.addAnimePlaceholder}
              maxLength={56}
            />
          </div>

          {/* Characters Unlimited Section */}
          <div className="ogd-top3-edit-group">
            <div className="ogd-fav-edit-head">
              <label className="ogd-studio-label">{tf.bestCharacters}</label>
              <span className="ogd-fav-count-badge tabular-nums">
                {interpolate(tf.addedCount, { count: draft.characters.length })}
              </span>
            </div>

            <SmartTagInput
              ordered
              tags={draft.characters}
              onTagsChange={(next) => setDraft((prev) => ({ ...prev, characters: next }))}
              presets={getPopularCharPresets(locale)}
              placeholder={tf.addCharPlaceholder}
              maxLength={48}
            />
          </div>

          {/* Games Unlimited Section */}
          <div className="ogd-top3-edit-group">
            <div className="ogd-fav-edit-head">
              <label className="ogd-studio-label">{tf.bestGames}</label>
              <span className="ogd-fav-count-badge tabular-nums">
                {interpolate(tf.addedCount, { count: draft.games.length })}
              </span>
            </div>

            <SmartTagInput
              ordered
              tags={draft.games}
              onTagsChange={(next) => setDraft((prev) => ({ ...prev, games: next }))}
              presets={POPULAR_GAME_PRESETS}
              placeholder={tf.addGamePlaceholder}
              maxLength={56}
            />
          </div>
        </div>

        <div className="ogd-fs-footer">
          <button type="button" className="ogd-studio-btn-cancel" onClick={() => setEditing(false)}>
            {tf.cancel}
          </button>
          <button type="button" className="ogd-studio-btn-save" onClick={handleSave}>
            <Check size={16} />
            <span>{tf.saveFavorites}</span>
          </button>
        </div>
      </div>
    ) : null;

  return (
    <div className="ogd-showcase-section ogd-animate-in ogd-delay-2">
      <div className="ogd-showcase-head">
        <h3>
          <Bookmark size={18} color="var(--otk-accent, #4ecdc4)" /> {tf.showcaseHeading}
        </h3>
        {!readOnly && (
          <button
            type="button"
            className="ogd-showcase-edit-btn"
            onClick={openEditor}
            aria-label={tf.editBtnAria}
            title={tf.editBtnTitle}
          >
            <Edit3 size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Adaptive Open-Length Favorite Anime & Characters */}
      <div className="ogd-top3-grid">
        <div className="ogd-top3-card">
          <div className="ogd-top3-title">
            <Tv size={15} />
            <span>{tf.bestAnime}</span>
            <span className="ogd-fav-mini-count tabular-nums">{favorites.anime.length}</span>
          </div>
          {favorites.anime.length === 0 ? (
            <p className="ogd-fav-empty-hint">{tf.emptyAnimeHint}</p>
          ) : (
            <ul className="ogd-fav-flow">
              {favorites.anime.map((title, idx) => (
                <li
                  key={`${title}-${idx}`}
                  className={`ogd-fav-chip ${getAdaptiveChipTier(title)}`}
                >
                  <span className="ogd-top3-rank tabular-nums">#{idx + 1}</span>
                  <span className="ogd-fav-chip-name">{title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="ogd-top3-card">
          <div className="ogd-top3-title">
            <UserCheck size={15} />
            <span>{tf.bestCharacters}</span>
            <span className="ogd-fav-mini-count tabular-nums">{favorites.characters.length}</span>
          </div>
          {favorites.characters.length === 0 ? (
            <p className="ogd-fav-empty-hint">{tf.emptyCharsHint}</p>
          ) : (
            <ul className="ogd-fav-flow">
              {favorites.characters.map((name, idx) => (
                <li key={`${name}-${idx}`} className={`ogd-fav-chip ${getAdaptiveChipTier(name)}`}>
                  <span className="ogd-top3-rank tabular-nums">#{idx + 1}</span>
                  <span className="ogd-fav-chip-name">{name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="ogd-top3-card">
          <div className="ogd-top3-title">
            <Gamepad2 size={15} />
            <span>{tf.bestGames}</span>
            <span className="ogd-fav-mini-count tabular-nums">{favorites.games.length}</span>
          </div>
          {favorites.games.length === 0 ? (
            <p className="ogd-fav-empty-hint">{tf.emptyGamesHint}</p>
          ) : (
            <ul className="ogd-fav-flow">
              {favorites.games.map((gameTitle, idx) => (
                <li
                  key={`${gameTitle}-${idx}`}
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

      {/* Horizontal Swipe Multi-Quotes Corner */}
      <PinnedQuotesCarousel
        pinnedQuotes={pinnedQuotes}
        onOpenQuotesTab={onOpenQuotesTab}
        readOnly={readOnly}
      />

      {/* Learning Summary Strip */}
      <div className="ogd-learning-strip">
        <div className="ogd-learning-strip-info">
          <BookOpen size={16} color="var(--otk-accent, #4ecdc4)" />
          <div>
            <span className="ogd-learning-strip-title">{tf.learningStripTitle}</span>
            <small>
              {interpolate(tf.learningStripStats, {
                total: learningStats.practicedTotal,
                xp: learningStats.learningXp,
              })}
            </small>
          </div>
        </div>
      </div>

      {editorModal && typeof document !== "undefined"
        ? createPortal(editorModal, document.body)
        : null}
    </div>
  );
}
