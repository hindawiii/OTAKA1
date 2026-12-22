import { useMemo, useState } from "react";
import {
  Bookmark,
  Check,
  Copy,
  Film,
  Layers,
  Pin,
  Quote as QuoteIcon,
  Search,
  User,
  Users,
  X,
} from "lucide-react";
import {
  DETAILED_ANIME_QUOTES,
  loadPinnedQuoteIds,
  loadSavedQuoteIds,
  localizeAnimeQuote,
  savePinnedQuoteIds,
  saveSavedQuoteIds,
  type QuoteCategory,
} from "@/lib/anime-quotes";
import { interpolate, useI18n } from "@/lib/i18n";
import { emitSmartNotification } from "@/lib/smart-notifications";
import { playUiSound } from "@/lib/ui-sounds";
import { SectionHeader } from "./AnimeShared";

const CATEGORY_IDS: QuoteCategory[] = ["all", "philosophy", "resolve", "loyalty", "sacrifice"];

export default function QuotesTab() {
  const { dict, locale } = useI18n();
  const aq = dict.anime.quotes;
  const [category, setCategory] = useState<QuoteCategory>("all");
  const [query, setQuery] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedQuoteIds());
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => loadPinnedQuoteIds());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const localizedQuotes = useMemo(
    () => DETAILED_ANIME_QUOTES.map((q) => localizeAnimeQuote(q, locale)),
    [locale],
  );

  const filteredQuotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localizedQuotes.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (onlySaved && !savedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.quote.toLowerCase().includes(q) ||
        item.speaker.toLowerCase().includes(q) ||
        item.recipient.toLowerCase().includes(q) ||
        item.anime.toLowerCase().includes(q) ||
        item.arc.toLowerCase().includes(q)
      );
    });
  }, [category, localizedQuotes, onlySaved, query, savedIds]);

  const toggleSave = (id: string) => {
    playUiSound("tap");
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      saveSavedQuoteIds(next);
      return next;
    });
  };

  const togglePinToProfile = (id: string, speaker: string) => {
    playUiSound("pin");
    const exists = pinnedIds.includes(id);
    const next = exists ? pinnedIds.filter((x) => x !== id) : [id, ...pinnedIds];
    setPinnedIds(next);
    savePinnedQuoteIds(next);
    if (!exists) {
      emitSmartNotification({
        id: `sn-pin-quote-${id}`,
        category: "achievement",
        title: aq.pinNotifTitle,
        body: interpolate(aq.pinNotifBody, { speaker, count: next.length }),
        action: { type: "profile" },
      });
    }
  };

  const copyQuote = async (
    id: string,
    text: string,
    speaker: string,
    anime: string,
    episode: string,
  ) => {
    const formatted =
      locale === "en"
        ? `“${text}”\n— ${speaker} (${anime} · ${episode})`
        : `«${text}»\n— ${speaker} (${anime} · ${episode})`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      /* ignore clipboard availability */
    }
  };

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<QuoteIcon size={18} className="ams-ico-accent" />}
        title={aq.title}
        subtitle={aq.subtitle}
      />

      <div className="ams-quotes-toolbar">
        <div className="ams-quotes-search-wrap">
          <Search size={16} className="ams-quotes-search-ico" aria-hidden="true" />
          <input
            type="text"
            className="ams-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={aq.searchPlaceholder}
            aria-label={aq.searchAria}
          />
          {query && (
            <button
              type="button"
              className="ams-quotes-search-clear"
              onClick={() => setQuery("")}
              aria-label={aq.clearSearchAria}
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="ams-cat-bar ams-cat-bar-5fit" role="tablist" aria-label={aq.categoriesAria}>
          {CATEGORY_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={category === id}
              className={`ams-cat-pill ${category === id ? "active" : ""}`}
              onClick={() => setCategory(id)}
            >
              {aq.categories[id]}
            </button>
          ))}
        </div>

        <div className="ams-quotes-stats-line">
          <span className="ams-tabular">
            {interpolate(aq.documentedCount, { count: filteredQuotes.length })}
          </span>
          <button
            type="button"
            className={`ams-quotes-saved-toggle ${onlySaved ? "active" : ""}`}
            onClick={() => setOnlySaved((v) => !v)}
          >
            <Bookmark size={14} fill={onlySaved ? "currentColor" : "none"} aria-hidden="true" />
            <span className="ams-tabular">
              {interpolate(aq.savedFilter, { count: savedIds.length })}
            </span>
          </button>
        </div>
      </div>

      {filteredQuotes.length === 0 ? (
        <div className="ams-coming">
          <h3>{aq.emptyTitle}</h3>
          <p>{aq.emptyDesc}</p>
          {(query || category !== "all" || onlySaved) && (
            <button
              type="button"
              className="ams-ext-btn ams-ext-ghost ams-empty-reset"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setOnlySaved(false);
              }}
            >
              {aq.showAllBtn}
            </button>
          )}
        </div>
      ) : (
        <div className="ams-quotes-grid">
          {filteredQuotes.map((item) => {
            const isSaved = savedIds.includes(item.id);
            const isPinned = pinnedIds.includes(item.id);
            const isCopied = copiedId === item.id;
            return (
              <article key={item.id} className={`ams-quote-card ${isPinned ? "pinned" : ""}`}>
                <div className="ams-quote-head">
                  <span className="ams-quote-anime">{item.anime}</span>
                  <span className="ams-quote-cat">{aq.categories[item.category]}</span>
                </div>

                <div className="ams-quote-pull">
                  <svg
                    className="ams-quote-watermark"
                    viewBox="0 0 64 48"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M26.5 6C14.8 9.2 8 17.6 8 29.4 8 38.2 13.6 43 20.6 43c6.2 0 10.9-4.5 10.9-10.4 0-5.7-4.3-10-10-10-1.6 0-3.1.3-4.3.9 1.2-5.7 5-10 11.1-12.5L26.5 6zm29 0C43.8 9.2 37 17.6 37 29.4 37 38.2 42.6 43 49.6 43c6.2 0 10.9-4.5 10.9-10.4 0-5.7-4.3-10-10-10-1.6 0-3.1.3-4.3.9 1.2-5.7 5-10 11.1-12.5L55.5 6z" />
                  </svg>
                  <blockquote className="ams-quote-text" dir="auto">
                    {item.quote}
                  </blockquote>
                  {item.quoteJp && (
                    <p className="ams-quote-jp" lang="ja" dir="ltr">
                      {item.quoteJp}
                    </p>
                  )}
                </div>

                <div className="ams-quote-meta-grid">
                  <div className="ams-quote-meta-cell">
                    <small>
                      <User size={11} aria-hidden="true" />
                      <span>{aq.speakerLabel}</span>
                    </small>
                    <strong title={item.speaker}>{item.speaker}</strong>
                  </div>
                  <div className="ams-quote-meta-cell">
                    <small>
                      <Users size={11} aria-hidden="true" />
                      <span>{aq.recipientLabel}</span>
                    </small>
                    <strong title={item.recipient}>{item.recipient}</strong>
                  </div>
                  <div className="ams-quote-meta-cell">
                    <small>
                      <Film size={11} aria-hidden="true" />
                      <span>{aq.episodeLabel}</span>
                    </small>
                    <strong title={item.episode}>{item.episode}</strong>
                  </div>
                  <div className="ams-quote-meta-cell">
                    <small>
                      <Layers size={11} aria-hidden="true" />
                      <span>{aq.arcLabel}</span>
                    </small>
                    <strong title={item.arc}>{item.arc}</strong>
                  </div>
                </div>

                <p className="ams-quote-note">{item.contextNote}</p>

                <div className="ams-quote-actions">
                  <button
                    type="button"
                    className={`ams-quote-btn ${isPinned ? "pinned" : ""}`}
                    onClick={() => togglePinToProfile(item.id, item.speaker)}
                  >
                    <Pin size={14} aria-hidden="true" />
                    <span>{isPinned ? aq.pinnedInProfile : aq.pinToProfile}</span>
                  </button>
                  <button
                    type="button"
                    className={`ams-quote-btn ${isSaved ? "active" : ""}`}
                    onClick={() => toggleSave(item.id)}
                  >
                    <Bookmark
                      size={14}
                      fill={isSaved ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                    <span>{isSaved ? aq.saved : aq.save}</span>
                  </button>
                  <button
                    type="button"
                    className="ams-quote-btn"
                    onClick={() =>
                      void copyQuote(item.id, item.quote, item.speaker, item.anime, item.episode)
                    }
                  >
                    {isCopied ? (
                      <Check size={14} aria-hidden="true" />
                    ) : (
                      <Copy size={14} aria-hidden="true" />
                    )}
                    <span>{isCopied ? aq.copied : aq.copy}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
