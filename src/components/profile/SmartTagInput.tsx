import { useState, type KeyboardEvent } from "react";
import { ArrowDown, ArrowUp, Check, Plus, X } from "lucide-react";
import { formatProfileTags, parseProfileTags } from "../../lib/profile-customization";
import { interpolate, useI18n } from "../../lib/i18n";

type SmartTagInputProps = {
  value?: string;
  onChange?: (nextStr: string) => void;
  tags?: string[];
  onTagsChange?: (nextTags: string[]) => void;
  ordered?: boolean;
  presets?: string[];
  placeholder?: string;
  maxLength?: number;
};

export default function SmartTagInput({
  value = "",
  onChange,
  tags: controlledTags,
  onTagsChange,
  ordered = false,
  presets = [],
  placeholder,
  maxLength = 40,
}: SmartTagInputProps) {
  const { dict } = useI18n();
  const tf = dict.dashboard.topFavorites;
  const resolvedPlaceholder = placeholder ?? tf.tagInputDefaultPlaceholder;
  const [inputValue, setInputValue] = useState("");

  const activeTags = controlledTags ?? parseProfileTags(value);

  const commitTags = (nextTags: string[]) => {
    if (onTagsChange) {
      onTagsChange(nextTags);
    }
    if (onChange) {
      onChange(formatProfileTags(nextTags));
    }
  };

  const addTag = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    if (activeTags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setInputValue("");
      return;
    }
    commitTags([...activeTags, cleaned]);
    setInputValue("");
  };

  const removeTag = (indexToRemove: number) => {
    commitTags(activeTags.filter((_, idx) => idx !== indexToRemove));
  };

  const moveTag = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= activeTags.length) return;
    const next = [...activeTags];
    [next[idx], next[target]] = [next[target], next[idx]];
    commitTags(next);
  };

  const togglePreset = (preset: string) => {
    const exists = activeTags.some((t) => t.toLowerCase() === preset.toLowerCase());
    if (exists) {
      commitTags(activeTags.filter((t) => t.toLowerCase() !== preset.toLowerCase()));
    } else {
      commitTags([...activeTags, preset]);
    }
  };

  return (
    <div className="ogd-smart-tag-container">
      <div className="ogd-fav-add-row">
        <input
          type="text"
          maxLength={maxLength}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter" || e.key === "," || e.key === "،") {
              e.preventDefault();
              addTag(inputValue);
            }
          }}
          placeholder={resolvedPlaceholder}
        />
        <button
          type="button"
          className="ogd-fav-add-btn"
          onClick={() => addTag(inputValue)}
          disabled={!inputValue.trim()}
        >
          <Plus size={16} />
          <span>{tf.addTagBtn}</span>
        </button>
      </div>

      {activeTags.length > 0 &&
        (ordered ? (
          <div className="ogd-fav-picked-list">
            {activeTags.map((item, idx) => (
              <div key={`${item}-${idx}`} className="ogd-fav-picked-row">
                <span className="ogd-top3-rank tabular-nums">#{idx + 1}</span>
                <span className="ogd-fav-picked-name">{item}</span>
                <div className="ogd-fav-picked-tools">
                  <button
                    type="button"
                    onClick={() => moveTag(idx, -1)}
                    disabled={idx === 0}
                    aria-label={tf.moveUpAria}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveTag(idx, 1)}
                    disabled={idx === activeTags.length - 1}
                    aria-label={tf.moveDownAria}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => removeTag(idx)}
                    aria-label={interpolate(tf.removeItemAria, { item })}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="ogd-smart-tag-chips">
            {activeTags.map((tag, idx) => (
              <span key={`${tag}-${idx}`} className="ogd-smart-tag-pill">
                <span>{tag}</span>
                <button
                  type="button"
                  className="ogd-smart-tag-remove"
                  onClick={() => removeTag(idx)}
                  aria-label={interpolate(tf.removeItemAria, { item: tag })}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        ))}

      {presets.length > 0 && (
        <div className="ogd-top3-presets">
          {presets.map((preset) => {
            const picked = activeTags.some((t) => t.toLowerCase() === preset.toLowerCase());
            return (
              <button
                key={preset}
                type="button"
                className={`ogd-top3-preset ${picked ? "picked" : ""}`}
                onClick={() => togglePreset(preset)}
              >
                {picked ? (
                  <Check size={12} strokeWidth={2.5} />
                ) : (
                  <Plus size={12} strokeWidth={2.5} />
                )}
                <span>{preset}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
