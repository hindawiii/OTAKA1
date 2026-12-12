import { useCallback, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { EMOJI_CATEGORIES, filterEmojiCatalog } from "@/lib/emoji-catalog";

const RECENT_EMOJIS_KEY = "ogd:recent-emojis:v1";
const DEFAULT_RECENTS = ["❤️", "🔥", "😂", "✨", "🤩", "👍", "😭", "🌸", "⚡", "🙏"];

function loadRecentEmojis(): string[] {
  if (typeof window === "undefined") return DEFAULT_RECENTS;
  try {
    const raw = window.localStorage.getItem(RECENT_EMOJIS_KEY);
    if (!raw) return DEFAULT_RECENTS;
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_RECENTS;
  } catch {
    return DEFAULT_RECENTS;
  }
}

export default function EmojiPickerPanel({
  title = "الإيموجي",
  onSelect,
  onClose,
}: {
  title?: string;
  onSelect: (emoji: string) => void;
  onClose: () => void;
}) {
  const [recents, setRecents] = useState<string[]>(() => loadRecentEmojis());
  const [activeCat, setActiveCat] = useState<string>(EMOJI_CATEGORIES[0].id);
  const [query, setQuery] = useState("");

  const handlePick = useCallback(
    (emojiChar: string) => {
      const nextRecents = [emojiChar, ...recents.filter((e) => e !== emojiChar)].slice(0, 12);
      setRecents(nextRecents);
      try {
        window.localStorage.setItem(RECENT_EMOJIS_KEY, JSON.stringify(nextRecents));
      } catch {
        /* ignore storage error */
      }
      onSelect(emojiChar);
    },
    [onSelect, recents],
  );

  const visibleRecents = useMemo(() => recents.slice(0, 10), [recents]);
  const searchResults = useMemo(() => filterEmojiCatalog(query), [query]);
  const isSearching = query.trim().length > 0;
  const currentCategory = useMemo(
    () => EMOJI_CATEGORIES.find((c) => c.id === activeCat) ?? EMOJI_CATEGORIES[0],
    [activeCat],
  );

  const displayedItems = isSearching ? searchResults : currentCategory.items;

  return (
    <div className="ogc-emoji-panel" dir="rtl" role="region" aria-label={title}>
      <div className="ogc-emoji-panel-head">
        <span>{title}</span>
        <div className="ogc-emoji-search-wrap">
          <Search size={14} className="ogc-emoji-search-ico" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث (قلب، ضحك، نار، سيف...)"
            aria-label="ابحث عن إيموجي"
          />
          {query && (
            <button
              type="button"
              className="ogc-emoji-search-clear"
              onClick={() => setQuery("")}
              aria-label="مسح بحث الإيموجي"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <button
          type="button"
          className="ogc-emoji-panel-close"
          onClick={onClose}
          aria-label="إغلاق لوحة الإيموجي"
        >
          <X size={16} />
        </button>
      </div>

      {!isSearching && (
        <>
          <div className="ogc-emoji-recents" aria-label="الأكثر استخداماً">
            {visibleRecents.map((em) => (
              <button
                key={em}
                type="button"
                className="ogc-emoji-recent-btn"
                onClick={() => handlePick(em)}
              >
                {em}
              </button>
            ))}
          </div>

          <div className="ogc-emoji-cats" role="tablist" aria-label="تصنيفات الإيموجي">
            {EMOJI_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCat === cat.id}
                className={`ogc-emoji-cat-tab ${activeCat === cat.id ? "active" : ""}`}
                onClick={() => setActiveCat(cat.id)}
              >
                <span aria-hidden="true">{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="ogc-emoji-grid-scroll">
        {displayedItems.length === 0 ? (
          <div className="ogc-emoji-empty">لا يوجد إيموجي مطابق لـ «{query.trim()}»</div>
        ) : (
          <div className="ogc-emoji-grid-row">
            {displayedItems.map((item) => (
              <button
                key={`${isSearching ? "search" : currentCategory.id}-${item.char}`}
                type="button"
                className="ogc-emoji-grid-btn"
                onClick={() => handlePick(item.char)}
              >
                {item.char}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
