import { useMemo, useState } from "react";
import {
  Check,
  Delete,
  Gauge,
  Grid2x2,
  Keyboard,
  RotateCcw,
  Trophy,
  Volume2,
  X,
} from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import {
  convertRomajiInput,
  detectWritingTargetScript,
  matchesJapaneseTyping,
} from "@/lib/jp-kana";
import { getVisualCueForItem } from "@/lib/jp-visual-cues";
import { speak, speakSlow } from "@/lib/speak";
import {
  buildJapaneseWritingTiles,
  getJpUnitText,
  getWritingAnswerTokens,
  type JpLearningUnit,
} from "../jp-units";

export interface JpWritingDrillProps {
  unit: JpLearningUnit;
  onClose: () => void;
  onComplete: (solvedIds: string[]) => void;
}

type WritingInputMode = "tiles" | "keyboard";

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function JpWritingDrill({ unit, onClose, onComplete }: JpWritingDrillProps) {
  const { locale, dict } = useI18n();
  const d = dict.rooms.languageRoom.jpDrills;
  const unitText = getJpUnitText(unit, locale);

  const [questions, setQuestions] = useState(() => {
    const valid = unit.items.filter((it) => getWritingAnswerTokens(it).length > 0);
    return shuffle(valid).slice(0, 6);
  });

  const [inputMode, setInputMode] = useState<WritingInputMode>("tiles");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [typedText, setTypedText] = useState("");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const targetTokens = useMemo(() => (current ? getWritingAnswerTokens(current) : []), [current]);
  const targetScript = useMemo(
    () => (current ? detectWritingTargetScript(current) : "hiragana"),
    [current],
  );
  const visualCue = useMemo(() => (current ? getVisualCueForItem(current.id) : null), [current]);

  const tileChoices = useMemo(() => {
    if (!current) return [];
    const raw = buildJapaneseWritingTiles(
      current,
      unit.items,
      Math.max(6, targetTokens.length + 2),
    );
    return shuffle(raw);
  }, [current, unit.items, targetTokens.length]);

  const handleReset = () => {
    setIndex(0);
    setSelected([]);
    setTypedText("");
    setStatus("idle");
    setSolvedIds([]);
    setFinished(false);
    const valid = unit.items.filter((it) => getWritingAnswerTokens(it).length > 0);
    setQuestions(shuffle(valid).slice(0, 6));
  };

  const handleSwitchMode = (mode: WritingInputMode) => {
    if (mode === inputMode) return;
    setInputMode(mode);
    if (status === "idle") {
      setSelected([]);
      setTypedText("");
    }
  };

  const handlePickTile = (tile: string) => {
    if (status !== "idle" || selected.length >= targetTokens.length) return;
    setSelected((prev) => [...prev, tile]);
  };

  const handleClear = () => {
    if (status !== "idle") return;
    setSelected([]);
    setTypedText("");
  };

  const handleBackspace = () => {
    if (status !== "idle") return;
    setSelected((prev) => prev.slice(0, -1));
  };

  const handleKeyboardChange = (raw: string) => {
    if (status !== "idle") return;
    setTypedText(convertRomajiInput(raw, targetScript));
  };

  const handleCheck = () => {
    if (!current || status !== "idle") return;
    const isCorrect =
      inputMode === "keyboard"
        ? matchesJapaneseTyping(typedText, current)
        : selected.length === targetTokens.length &&
          selected.every((tok, idx) => tok === targetTokens[idx]);

    if (isCorrect) {
      setStatus("correct");
      speak(current.speakText, "ja-JP");
      setSolvedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
    } else {
      setStatus("wrong");
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      onComplete(solvedIds);
    } else {
      setIndex((i) => i + 1);
      setSelected([]);
      setTypedText("");
      setStatus("idle");
    }
  };

  if (!current) return null;

  const pct = questions.length > 0 ? Math.round((solvedIds.length / questions.length) * 100) : 0;
  const canCheck =
    inputMode === "keyboard" ? typedText.trim().length > 0 : selected.length >= targetTokens.length;

  return (
    <div className="jpr-shell">
      <header className="jpd-header">
        <div className="jpd-header-top">
          <button
            type="button"
            className="jpr-icon-btn"
            aria-label={d.closeDrillAria}
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>

          <h1 className="jpd-title">
            {d.writingTitle} · {unitText.title}
          </h1>

          <span className="jpd-score-pill tabular-nums" dir="ltr">
            {Math.min(index + 1, questions.length)}/{questions.length}
          </span>
        </div>

        <div
          className="jpd-segments"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, questions.length)}, minmax(0, 1fr))`,
          }}
        >
          {questions.map((q, i) => (
            <span key={q.id} className={`jpd-seg ${i < index || finished ? "filled" : ""}`} />
          ))}
        </div>

        {!finished && (
          <div
            className="jpr-switcher jpr-switcher-2"
            role="tablist"
            aria-label={d.writingModeSwitcherAria}
          >
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === "tiles"}
              className={`jpr-switcher-tab ${inputMode === "tiles" ? "active" : ""}`}
              onClick={() => handleSwitchMode("tiles")}
            >
              <Grid2x2 size={14} aria-hidden="true" />
              <span>{d.writingModeTiles}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === "keyboard"}
              className={`jpr-switcher-tab ${inputMode === "keyboard" ? "active" : ""}`}
              onClick={() => handleSwitchMode("keyboard")}
            >
              <Keyboard size={14} aria-hidden="true" />
              <span>{d.writingModeKeyboard}</span>
            </button>
          </div>
        )}
      </header>

      {finished ? (
        <section className="jpd-result-card">
          <Trophy size={32} className="jpd-result-trophy" aria-hidden="true" />
          <h2 className="jpd-result-title">{d.finishTitle}</h2>
          <div className="jpd-result-score tabular-nums" dir="ltr">
            {pct}%
          </div>
          <p className="jpd-result-sub tabular-nums">
            {interpolate(d.finishSummary, {
              score: solvedIds.length,
              total: questions.length,
              pct,
            })}
          </p>
          <div className="jpd-actions-row">
            <button type="button" className="jpp-btn-secondary" onClick={handleReset}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>{d.replayBtn}</span>
            </button>
            <button type="button" className="jpp-btn-primary" onClick={onClose}>
              <span>{d.backToHubBtn}</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="jpd-prompt-card">
            <span className="jpd-instruction">{d.writingPrompt}</span>

            {visualCue && (
              <div className="jpd-cue-hero" aria-hidden="true">
                <img
                  src={visualCue.src}
                  alt=""
                  width={48}
                  height={48}
                  decoding="async"
                  className="jpd-cue-img"
                />
              </div>
            )}

            <div className="jpd-clue-display" dir={current.displayValue ? "ltr" : undefined}>
              {current.displayValue ?? (locale === "en" ? current.en : current.ar)}
            </div>

            {current.displayValue && (
              <span className="jpd-clue-sub">{locale === "en" ? current.en : current.ar}</span>
            )}

            <div className="jpd-audio-row">
              <button
                type="button"
                className="jpd-audio-chip"
                onClick={() => speak(current.speakText, "ja-JP")}
              >
                <Volume2 size={15} aria-hidden="true" />
                <span>{d.listenButton}</span>
              </button>
              <button
                type="button"
                className="jpd-audio-chip"
                onClick={() => speakSlow(current.speakText, "ja-JP")}
              >
                <Gauge size={15} aria-hidden="true" />
                <span>{d.listenSlowButton}</span>
              </button>
            </div>

            {inputMode === "tiles" ? (
              <div className="jpd-slots-row" dir="ltr">
                {targetTokens.map((_, slotIdx) => {
                  const value = selected[slotIdx];
                  const isActive = status === "idle" && slotIdx === selected.length;
                  return (
                    <span
                      key={slotIdx}
                      lang="ja"
                      className={`jpd-slot ${
                        status === "correct"
                          ? "correct"
                          : status === "wrong"
                            ? "wrong"
                            : value
                              ? "filled"
                              : isActive
                                ? "active"
                                : ""
                      }`}
                    >
                      {value ?? (isActive ? <span className="jpd-caret" aria-hidden="true" /> : "")}
                    </span>
                  );
                })}
              </div>
            ) : (
              <form
                className="jpd-ime-box"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (status === "idle" && canCheck) {
                    handleCheck();
                  } else if (status !== "idle") {
                    handleNext();
                  }
                }}
              >
                <input
                  type="text"
                  dir="ltr"
                  lang="ja"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  readOnly={status !== "idle"}
                  value={typedText}
                  onChange={(e) => handleKeyboardChange(e.target.value)}
                  placeholder={d.writingInputPlaceholder}
                  aria-label={d.writingModeKeyboard}
                  className={`jpd-ime-input ${
                    status === "correct" ? "correct" : status === "wrong" ? "wrong" : ""
                  }`}
                />
                <span className="jpd-ime-hint">
                  {targetScript === "katakana"
                    ? d.writingImeHintKatakana
                    : d.writingImeHintHiragana}
                </span>
              </form>
            )}
          </section>

          {status !== "idle" && (
            <div className={`jpd-feedback ${status}`} role="status">
              <Check size={16} aria-hidden="true" />
              <span>
                {status === "correct"
                  ? `${d.writingCorrect} · ${current.jp}`
                  : interpolate(d.writingWrong, {
                      answer: current.furigana ? `${current.jp} (${current.furigana})` : current.jp,
                    })}
              </span>
            </div>
          )}

          {inputMode === "tiles" && (
            <div className="jpd-tiles-grid" dir="ltr">
              {tileChoices.map((tile, idx) => (
                <button
                  key={`${tile}:${idx}`}
                  type="button"
                  lang="ja"
                  className="jpd-tile-btn"
                  onClick={() => handlePickTile(tile)}
                >
                  {tile}
                </button>
              ))}
            </div>
          )}

          <div className="jpd-actions-row">
            {status === "idle" ? (
              <>
                <button
                  type="button"
                  className="jpp-btn-secondary"
                  onClick={
                    inputMode === "tiles" && selected.length > 0 ? handleBackspace : handleClear
                  }
                >
                  <Delete size={15} aria-hidden="true" />
                  <span>{d.writingClear}</span>
                </button>
                <button
                  type="button"
                  className="jpp-btn-primary"
                  disabled={!canCheck}
                  onClick={handleCheck}
                >
                  <span>{d.writingCheck}</span>
                </button>
              </>
            ) : (
              <button type="button" className="jpp-btn-primary jpd-span-full" onClick={handleNext}>
                <span>{d.nextQuestion}</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
