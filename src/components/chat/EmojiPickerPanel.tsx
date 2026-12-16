import { useCallback, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { EMOJI_CATEGORIES, filterEmojiCatalog, getEmojiCategoryLabel } from "@/lib/emoji-catalog";
import { interpolate, useI18n } from "@/lib/i18n";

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
  title,
  onSelect,
  onClose,
}: {
  title?: string;
  onSelect: (emoji: string) => void;
  onClose: () => void;
}) {
  const { locale, dict } = useI18n();
  const te = dict.chat.emojiPanel;
  const resolvedTitle = title || te.defaultTitle;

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
    <div className="ogc-emoji-panel" role="region" aria-label={resolvedTitle}>
      <div className="ogc-emoji-panel-head">
        <span>{resolvedTitle}</span>
        <div className="ogc-emoji-search-wrap">
          <Search size={14} className="ogc-emoji-search-ico" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={te.searchPlaceholder}
            aria-label={te.searchAria}
          />
          {query && (
            <button
              type="button"
              className="ogc-emoji-search-clear"
              onClick={() => setQuery("")}
              aria-label={te.clearSearchAria}
            >
              <X size={13} />
            </button>
          )}
        </div>
        <button
          type="button"
          className="ogc-emoji-panel-close"
          onClick={onClose}
          aria-label={te.closeAria}
        >
          <X size={16} />
        </button>
      </div>

      {!isSearching && (
        <>
          <div className="ogc-emoji-recents" aria-label={te.recentsAria}>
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

          <div className="ogc-emoji-cats" role="tablist" aria-label={te.categoriesAria}>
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
                <span>{getEmojiCategoryLabel(cat, locale)}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="ogc-emoji-grid-scroll">
        {displayedItems.length === 0 ? (
          <div className="ogc-emoji-empty">
            {interpolate(te.emptySearch, { query: query.trim() })}
          </div>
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
