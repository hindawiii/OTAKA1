import { useMemo, useState } from "react";
import { Check, Delete, Gauge, RotateCcw, Trophy, Volume2, X } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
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

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const targetTokens = useMemo(() => (current ? getWritingAnswerTokens(current) : []), [current]);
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
    setStatus("idle");
    setSolvedIds([]);
    setFinished(false);
    const valid = unit.items.filter((it) => getWritingAnswerTokens(it).length > 0);
    setQuestions(shuffle(valid).slice(0, 6));
  };

  const handlePickTile = (tile: string) => {
    if (status !== "idle" || selected.length >= targetTokens.length) return;
    setSelected((prev) => [...prev, tile]);
  };

  const handleClear = () => {
    if (status !== "idle") return;
    setSelected([]);
  };

  const handleBackspace = () => {
    if (status !== "idle") return;
    setSelected((prev) => prev.slice(0, -1));
  };

  const handleCheck = () => {
    if (!current || selected.length === 0 || status !== "idle") return;
    const isCorrect =
      selected.length === targetTokens.length &&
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
      setStatus("idle");
    }
  };

  if (!current) return null;

  const pct = questions.length > 0 ? Math.round((solvedIds.length / questions.length) * 100) : 0;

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

            {/* Pure Japanese Answer Slots */}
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
          </section>

          {status !== "idle" && (
            <div className={`jpd-feedback ${status}`} role="status">
              <Check size={16} aria-hidden="true" />
              <span>
                {status === "correct"
                  ? `${d.writingCorrect} · ${current.jp}`
                  : interpolate(d.writingWrong, { answer: current.jp })}
              </span>
            </div>
          )}

          {/* 100% Pure Japanese Kana/Kanji Tile Keyboard */}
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

          <div className="jpd-actions-row">
            {status === "idle" ? (
              <>
                <button
                  type="button"
                  className="jpp-btn-secondary"
                  onClick={selected.length > 0 ? handleBackspace : handleClear}
                >
                  <Delete size={15} aria-hidden="true" />
                  <span>{d.writingClear}</span>
                </button>
                <button
                  type="button"
                  className="jpp-btn-primary"
                  disabled={selected.length < targetTokens.length}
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
