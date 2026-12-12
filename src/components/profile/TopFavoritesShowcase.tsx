import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Film,
  Quote,
  Sparkles,
  Tv,
  UserCheck,
  X,
} from "lucide-react";
import {
  POPULAR_ANIME_PRESETS,
  POPULAR_CHAR_PRESETS,
  type TopFavoritesState,
} from "../../lib/profile-customization";
import type { DetailedAnimeQuote } from "../../lib/anime-quotes";
import SmartTagInput from "./SmartTagInput";

type TopFavoritesShowcaseProps = {
  favorites: TopFavoritesState;
  pinnedQuotes: DetailedAnimeQuote[];
  learningStats: { practicedTotal: number; learningXp: number };
  onSaveFavorites?: (next: TopFavoritesState) => void;
  onOpenQuotesTab?: () => void;
  readOnly?: boolean;
};

export function getAdaptiveChipTier(name: string): "is-short" | "is-medium" | "is-long" {
  const len = name.trim().length;
  if (len <= 12) return "is-short";
  if (len <= 22) return "is-medium";
  return "is-long";
}

export function PinnedQuotesCarousel({
  pinnedQuotes,
  onOpenQuotesTab,
  readOnly = false,
}: {
  pinnedQuotes: DetailedAnimeQuote[];
  onOpenQuotesTab?: () => void;
  readOnly?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    setActiveSlide(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: "auto" });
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
          <span>ركن المقولات المثبتة</span>
          {pinnedQuotes.length > 0 && (
            <span className="ogd-quote-count-pill tabular-nums">{pinnedQuotes.length}</span>
          )}
        </div>

        <div className="ogd-quote-head-tools">
          {pinnedQuotes.length > 1 && (
            <div className="ogd-quote-nav-btns" aria-label="التنقل بين المقولات">
              <button
                type="button"
                className="ogd-quote-nav-btn"
                disabled={activeSlide === 0}
                onClick={() => scrollToSlide(activeSlide - 1)}
                aria-label="المقولة السابقة"
              >
                <ChevronRight size={15} />
              </button>
              <button
                type="button"
                className="ogd-quote-nav-btn"
                disabled={activeSlide >= pinnedQuotes.length - 1}
                onClick={() => scrollToSlide(activeSlide + 1)}
                aria-label="المقولة التالية"
              >
                <ChevronLeft size={15} />
              </button>
            </div>
          )}

          {!readOnly && onOpenQuotesTab && (
            <button type="button" className="ogd-pinned-quote-change" onClick={onOpenQuotesTab}>
              <Film size={13} />
              <span>استكشاف المقولات</span>
            </button>
          )}
        </div>
      </div>

      {pinnedQuotes.length > 0 ? (
        <>
          <div
            ref={trackRef}
            className="ogd-quotes-carousel"
            onScroll={handleTrackScroll}
            role="region"
            aria-label="مقولات الأنمي المثبتة"
          >
            {pinnedQuotes.map((quote) => (
              <article key={quote.id} className="ogd-quote-slide">
                <div className="ogd-pinned-quote-body">
                  <blockquote className="ogd-pinned-quote-text">«{quote.quoteAr}»</blockquote>
                  {quote.quoteJp && (
                    <p className="ogd-pinned-quote-jp" dir="ltr">
                      {quote.quoteJp}
                    </p>
                  )}
                  <div className="ogd-pinned-quote-meta">
                    <span>
                      <strong>من قالها:</strong> {quote.speaker}
                    </span>
                    <span>
                      <strong>لمن قيلت:</strong> {quote.recipient}
                    </span>
                    <span>
                      <strong>العمل:</strong> {quote.anime} · {quote.episode}
                    </span>
                    <span>
                      <strong>الآرك:</strong> {quote.arc}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {pinnedQuotes.length > 1 && (
            <div className="ogd-quote-dots" role="tablist" aria-label="مؤشرات المقولات">
              {pinnedQuotes.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSlide === idx}
                  aria-label={`المقولة ${idx + 1}`}
                  className={`ogd-quote-dot ${activeSlide === idx ? "active" : ""}`}
                  onClick={() => scrollToSlide(idx)}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="ogd-pinned-quote-empty">
          <p>
            {readOnly
              ? "لا توجد مقولات مثبتة حالياً."
              : "لم تثبّت أي مقولة أنمي بعد — ثبّت مقولة أو أكثر لعرضها بالتمرير هنا."}
          </p>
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
    });
    setEditing(true);
  };

  const handleSave = () => {
    if (!onSaveFavorites) return;
    onSaveFavorites({
      anime: draft.anime.map((s) => s.trim()).filter(Boolean),
      characters: draft.characters.map((s) => s.trim()).filter(Boolean),
    });
    setEditing(false);
  };

  const editorModal =
    editing && !readOnly ? (
      <div
        className="ogd-fullscreen-modal"
        role="dialog"
        aria-modal="true"
        aria-label="تعديل الأنمي والشخصيات المفضلة"
        dir="rtl"
      >
        <div className="ogd-fs-head">
          <div className="ogd-fs-title">
            <Sparkles size={19} />
            <h3>تعديل المفضلة بحرية</h3>
          </div>
          <button
            type="button"
            className="ogd-fs-close"
            onClick={() => setEditing(false)}
            aria-label="إغلاق"
          >
            <X size={19} />
          </button>
        </div>

        <div className="ogd-fs-body">
          {/* Anime Unlimited Section */}
          <div className="ogd-top3-edit-group">
            <div className="ogd-fav-edit-head">
              <label className="ogd-studio-label">أفضل الأنميات</label>
              <span className="ogd-fav-count-badge tabular-nums">{draft.anime.length} مضاف</span>
            </div>

            <SmartTagInput
              ordered
              tags={draft.anime}
              onTagsChange={(next) => setDraft((prev) => ({ ...prev, anime: next }))}
              presets={POPULAR_ANIME_PRESETS}
              placeholder="أضف أي أنمي تفضله..."
              maxLength={56}
            />
          </div>

          {/* Characters Unlimited Section */}
          <div className="ogd-top3-edit-group">
            <div className="ogd-fav-edit-head">
              <label className="ogd-studio-label">أفضل الشخصيات</label>
              <span className="ogd-fav-count-badge tabular-nums">
                {draft.characters.length} مضاف
              </span>
            </div>

            <SmartTagInput
              ordered
              tags={draft.characters}
              onTagsChange={(next) => setDraft((prev) => ({ ...prev, characters: next }))}
              presets={POPULAR_CHAR_PRESETS}
              placeholder="أضف أي شخصية مفضلة..."
              maxLength={48}
            />
          </div>
        </div>

        <div className="ogd-fs-footer">
          <button type="button" className="ogd-studio-btn-cancel" onClick={() => setEditing(false)}>
            إلغاء
          </button>
          <button type="button" className="ogd-studio-btn-save" onClick={handleSave}>
            <Check size={16} />
            <span>حفظ المفضلة</span>
          </button>
        </div>
      </div>
    ) : null;

  return (
    <div className="ogd-showcase-section ogd-animate-in ogd-delay-2">
      <div className="ogd-showcase-head">
        <h3>
          <Sparkles size={18} color="var(--otk-accent, #4ecdc4)" /> مفضلات الأوتاكو والذوق الشخصي
        </h3>
        {!readOnly && (
          <button
            type="button"
            className="ogd-showcase-edit-btn"
            onClick={openEditor}
            aria-label="تعديل الأنمي والشخصيات المفضلة"
            title="تعديل المفضلة"
          >
            <Edit3 size={15} />
          </button>
        )}
      </div>

      {/* Adaptive Open-Length Favorite Anime & Characters */}
      <div className="ogd-top3-grid">
        <div className="ogd-top3-card">
          <div className="ogd-top3-title">
            <Tv size={15} />
            <span>أفضل الأنميات</span>
            <span className="ogd-fav-mini-count tabular-nums">{favorites.anime.length}</span>
          </div>
          {favorites.anime.length === 0 ? (
            <p className="ogd-fav-empty-hint">لم تُضف أنميات مفضلة بعد.</p>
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
            <span>أفضل الشخصيات</span>
            <span className="ogd-fav-mini-count tabular-nums">{favorites.characters.length}</span>
          </div>
          {favorites.characters.length === 0 ? (
            <p className="ogd-fav-empty-hint">لم تُضف شخصيات مفضلة بعد.</p>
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
            <strong>مسار اللغات (اليابانية والإنجليزية والعربية)</strong>
            <small>
              <span className="tabular-nums">{learningStats.practicedTotal}</span> درساً وتدريباً
              منجزاً · <span className="tabular-nums">{learningStats.learningXp}</span> XP لغوي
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
