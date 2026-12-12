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
  QUOTE_CATEGORIES,
  loadPinnedQuoteIds,
  loadSavedQuoteIds,
  savePinnedQuoteIds,
  saveSavedQuoteIds,
  type QuoteCategory,
} from "@/lib/anime-quotes";
import { emitSmartNotification } from "@/lib/smart-notifications";
import { playUiSound } from "@/lib/ui-sounds";
import { SectionHeader } from "./AnimeShared";

const CATEGORY_LABELS: Record<Exclude<QuoteCategory, "all">, string> = {
  philosophy: "فلسفة",
  resolve: "عزيمة وإرادة",
  loyalty: "ولاء وصداقة",
  sacrifice: "تضحية",
};

export default function QuotesTab() {
  const [category, setCategory] = useState<QuoteCategory>("all");
  const [query, setQuery] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedQuoteIds());
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => loadPinnedQuoteIds());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredQuotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DETAILED_ANIME_QUOTES.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (onlySaved && !savedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.quoteAr.toLowerCase().includes(q) ||
        item.speaker.toLowerCase().includes(q) ||
        item.recipient.toLowerCase().includes(q) ||
        item.anime.toLowerCase().includes(q) ||
        item.arc.toLowerCase().includes(q)
      );
    });
  }, [category, onlySaved, query, savedIds]);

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
        title: "تم تثبيت المقولة في ملفك",
        body: `أصبحت مقولة «${speaker}» معروضة ضمن ركن المقولات في ملفك (${next.length} مثبتة).`,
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
    const formatted = `«${text}»\n— ${speaker} (${anime} · ${episode})`;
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
        title="مقولات الأنمي المفصّلة"
        subtitle="كل مقولة موثّقة بالقائل والمخاطَب ورقم الحلقة والآرك"
      />

      <div className="ams-quotes-toolbar">
        <div className="ams-quotes-search-wrap">
          <Search size={16} className="ams-quotes-search-ico" aria-hidden="true" />
          <input
            type="text"
            className="ams-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالمقولة، القائل، الأنمي أو الآرك..."
            aria-label="البحث في المقولات"
          />
          {query && (
            <button
              type="button"
              className="ams-quotes-search-clear"
              onClick={() => setQuery("")}
              aria-label="مسح البحث"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="ams-cat-bar" role="tablist" aria-label="تصنيف المقولات">
          {QUOTE_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={category === c.id}
              className={`ams-cat-pill ${category === c.id ? "active" : ""}`}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="ams-quotes-stats-line">
          <span className="ams-tabular">{filteredQuotes.length} مقولة موثّقة</span>
          <button
            type="button"
            className={`ams-quotes-saved-toggle ${onlySaved ? "active" : ""}`}
            onClick={() => setOnlySaved((v) => !v)}
          >
            <Bookmark size={14} fill={onlySaved ? "currentColor" : "none"} aria-hidden="true" />
            <span className="ams-tabular">المحفوظة ({savedIds.length})</span>
          </button>
        </div>
      </div>

      {filteredQuotes.length === 0 ? (
        <div className="ams-coming">
          <h3>لا توجد مقولات مطابقة</h3>
          <p>جرّب تعديل كلمات البحث أو تغيير التصنيف.</p>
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
              إظهار كل المقولات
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
                  <span className="ams-quote-cat">{CATEGORY_LABELS[item.category]}</span>
                </div>

                <blockquote className="ams-quote-text">«{item.quoteAr}»</blockquote>
                {item.quoteJp && <p className="ams-quote-jp">{item.quoteJp}</p>}

                <div className="ams-quote-meta-grid">
                  <div className="ams-quote-meta-cell">
                    <small>
                      <User size={11} aria-hidden="true" />
                      <span>من قالها</span>
                    </small>
                    <strong title={item.speaker}>{item.speaker}</strong>
                  </div>
                  <div className="ams-quote-meta-cell">
                    <small>
                      <Users size={11} aria-hidden="true" />
                      <span>لمن قيلت</span>
                    </small>
                    <strong title={item.recipient}>{item.recipient}</strong>
                  </div>
                  <div className="ams-quote-meta-cell">
                    <small>
                      <Film size={11} aria-hidden="true" />
                      <span>الحلقة</span>
                    </small>
                    <strong title={item.episode}>{item.episode}</strong>
                  </div>
                  <div className="ams-quote-meta-cell">
                    <small>
                      <Layers size={11} aria-hidden="true" />
                      <span>الآرك</span>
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
                    <span>{isPinned ? "مثبتة في ملفي" : "تثبيت في ملفي"}</span>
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
                    <span>{isSaved ? "محفوظة" : "حفظ"}</span>
                  </button>
                  <button
                    type="button"
                    className="ams-quote-btn"
                    onClick={() =>
                      void copyQuote(item.id, item.quoteAr, item.speaker, item.anime, item.episode)
                    }
                  >
                    {isCopied ? (
                      <Check size={14} aria-hidden="true" />
                    ) : (
                      <Copy size={14} aria-hidden="true" />
                    )}
                    <span>{isCopied ? "تم النسخ" : "نسخ"}</span>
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
