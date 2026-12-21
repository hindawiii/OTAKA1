import { useCallback, useEffect, useState } from "react";
import { Check, Gauge, RotateCcw, Trophy, Volume2, X } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { recordJpCurriculumOutcome } from "@/lib/jp-game-deck";
import {
  buildGrammarDrillSession,
  type ConjugationDrillItem,
  type GrammarDrillMode,
  type GrammarDrillOption,
  type GrammarDrillQuestion,
  type ParticleDrillItem,
  type WordGrammarClass,
} from "@/lib/jp-grammar-drills";
import { speak, speakSlow } from "@/lib/speak";

export interface JpGrammarDrillProps {
  initialMode?: GrammarDrillMode;
  mistakeIds?: ReadonlySet<string>;
  onClose: () => void;
  onComplete: (result: {
    mode: GrammarDrillMode;
    solvedIds: string[];
    score: number;
    total: number;
  }) => void;
}

const MODE_TABS: readonly GrammarDrillMode[] = ["particles", "conjugation"];

export default function JpGrammarDrill({
  initialMode = "particles",
  mistakeIds,
  onClose,
  onComplete,
}: JpGrammarDrillProps) {
  const { locale, dict } = useI18n();
  const lr = dict.rooms.languageRoom;
  const g = lr.jpGrammarDrill;
  const d = lr.jpDrills;

  const [mode, setMode] = useState<GrammarDrillMode>(initialMode);
  const [questions, setQuestions] = useState<GrammarDrillQuestion[]>(() =>
    buildGrammarDrillSession(initialMode, 8, mistakeIds),
  );
  const [index, setIndex] = useState(0);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  const startMode = useCallback(
    (nextMode: GrammarDrillMode) => {
      setMode(nextMode);
      setQuestions(buildGrammarDrillSession(nextMode, 8, mistakeIds));
      setIndex(0);
      setPickedOptionId(null);
      setSolvedIds([]);
      setScore(0);
      setFinished(false);
    },
    [mistakeIds],
  );

  // Clean up any stale state if initialMode prop changes
  useEffect(() => {
    setMode(initialMode);
    setQuestions(buildGrammarDrillSession(initialMode, 8, mistakeIds));
    setIndex(0);
    setPickedOptionId(null);
    setSolvedIds([]);
    setScore(0);
    setFinished(false);
  }, [initialMode, mistakeIds]);

  const classLabel = (wordClass: WordGrammarClass): string => {
    return g.wordClasses[wordClass];
  };

  const getSpeakText = (item: ParticleDrillItem | ConjugationDrillItem): string => {
    return item.mode === "particles" ? item.fullJp : item.answerJp;
  };

  const handlePick = (option: GrammarDrillOption) => {
    if (!current || pickedOptionId !== null || finished) return;
    setPickedOptionId(option.id);

    const isHit = option.id === current.correctOptionId;
    if (isHit) {
      setScore((prev) => prev + 1);
      setSolvedIds((prev) =>
        prev.includes(current.item.linkedItemId) ? prev : [...prev, current.item.linkedItemId],
      );
    }

    recordJpCurriculumOutcome({
      itemId: current.item.linkedItemId,
      correct: isHit,
    });

    speak(getSpeakText(current.item), "ja-JP");
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      onComplete({
        mode,
        solvedIds,
        score,
        total: questions.length,
      });
      return;
    }
    setIndex((prev) => prev + 1);
    setPickedOptionId(null);
  };

  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const pickedOption = current?.options.find((opt) => opt.id === pickedOptionId) ?? null;
  const isCurrentHit = pickedOptionId !== null && pickedOptionId === current?.correctOptionId;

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

          <h1 className="jpd-title">{g.title}</h1>

          <span className="jpd-score-pill tabular-nums" dir="ltr">
            {finished ? `${score}/${questions.length}` : `${index + 1}/${questions.length}`}
          </span>
        </div>

        <div className="jpr-switcher jpr-switcher-2" role="tablist" aria-label={g.modeSwitcherAria}>
          {MODE_TABS.map((tabMode) => (
            <button
              key={tabMode}
              type="button"
              role="tab"
              aria-selected={mode === tabMode}
              className={`jpr-switcher-tab ${mode === tabMode ? "active" : ""}`}
              onClick={() => startMode(tabMode)}
            >
              {g.modes[tabMode]}
            </button>
          ))}
        </div>

        <div
          className="jpd-segments"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, questions.length)}, minmax(0, 1fr))`,
          }}
        >
          {questions.map((q, i) => (
            <span key={q.item.id} className={`jpd-seg ${i < index || finished ? "filled" : ""}`} />
          ))}
        </div>
      </header>

      {finished || !current ? (
        <section className="jpd-result-card">
          <Trophy size={32} className="jpd-result-trophy" aria-hidden="true" />
          <h2 className="jpd-result-title">{d.finishTitle}</h2>
          <div className="jpd-result-score tabular-nums" dir="ltr">
            {pct}%
          </div>
          <p className="jpd-result-sub tabular-nums">
            {interpolate(d.finishSummary, {
              score,
              total: questions.length,
              pct,
            })}
          </p>
          <div className="jpd-actions-row">
            <button type="button" className="jpp-btn-secondary" onClick={() => startMode(mode)}>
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
            {current.item.mode === "particles"
              ? (() => {
                  const ptItem = current.item;
                  return (
                    <>
                      <span className="jpd-instruction">{g.particleInstruction}</span>

                      <div className="jpg-sentence" dir="ltr" lang="ja">
                        <span>{ptItem.sentenceBefore}</span>
                        <span
                          className={`jpg-blank-slot ${
                            pickedOptionId === null
                              ? "is-empty"
                              : isCurrentHit
                                ? "is-correct"
                                : "is-wrong"
                          }`}
                        >
                          {pickedOption ? pickedOption.jp : "？"}
                        </span>
                        <span>{ptItem.sentenceAfter}</span>
                      </div>

                      <div className="jpd-clue-sub">{locale === "en" ? ptItem.en : ptItem.ar}</div>

                      <div className="jpd-audio-row">
                        <button
                          type="button"
                          className="jpd-audio-chip"
                          onClick={() => speak(ptItem.fullJp, "ja-JP")}
                        >
                          <Volume2 size={15} aria-hidden="true" />
                          <span>{d.listenButton}</span>
                        </button>
                        <button
                          type="button"
                          className="jpd-audio-chip"
                          onClick={() => speakSlow(ptItem.fullJp, "ja-JP")}
                        >
                          <Gauge size={15} aria-hidden="true" />
                          <span>{d.listenSlowButton}</span>
                        </button>
                      </div>
                    </>
                  );
                })()
              : (() => {
                  const cjItem = current.item;
                  return (
                    <>
                      <span className="jpd-instruction">{g.conjugationInstruction}</span>

                      <div className="jpg-conj-head">
                        <div className="jpg-base-jp" dir="ltr" lang="ja">
                          {cjItem.baseJp}
                        </div>
                        <div className="jpg-base-meta">
                          <span dir="ltr">{cjItem.baseRomaji}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{locale === "en" ? cjItem.meaningEn : cjItem.meaningAr}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{classLabel(cjItem.wordClass)}</span>
                        </div>
                      </div>

                      <div className="jpg-target-form">
                        <span className="jpg-target-kicker">{g.targetFormLabel}</span>
                        <span className="jpg-target-name">
                          {locale === "en" ? cjItem.targetFormEn : cjItem.targetFormAr}
                        </span>
                      </div>

                      <div className="jpd-audio-row">
                        <button
                          type="button"
                          className="jpd-audio-chip"
                          onClick={() => speak(cjItem.baseJp, "ja-JP")}
                        >
                          <Volume2 size={15} aria-hidden="true" />
                          <span>{g.listenBaseBtn}</span>
                        </button>
                        {pickedOptionId !== null && (
                          <button
                            type="button"
                            className="jpd-audio-chip is-active"
                            onClick={() => speakSlow(cjItem.answerJp, "ja-JP")}
                          >
                            <Gauge size={15} aria-hidden="true" />
                            <span>{d.listenSlowButton}</span>
                          </button>
                        )}
                      </div>
                    </>
                  );
                })()}
          </section>

          <div className="jpd-options-grid">
            {current.options.map((opt) => {
              const isSelected = pickedOptionId === opt.id;
              const isCorrectOpt = opt.id === current.correctOptionId;
              const reveal = pickedOptionId !== null;
              const optClass = reveal
                ? isCorrectOpt
                  ? "is-correct"
                  : isSelected
                    ? "is-wrong"
                    : ""
                : "";

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={reveal}
                  className={`jpd-option-btn ${optClass}`}
                  onClick={() => handlePick(opt)}
                >
                  <span className="jpd-option-jp" dir="ltr" lang="ja">
                    {opt.jp}
                  </span>
                  {opt.romaji && (
                    <span className="jpg-opt-romaji" dir="ltr">
                      {opt.romaji}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {pickedOptionId !== null && (
            <>
              <div
                className={`jpd-feedback jpg-explain-box ${isCurrentHit ? "correct" : "wrong"}`}
                role="status"
              >
                <div className="jpg-explain-head">
                  <Check size={16} aria-hidden="true" />
                  <span dir="ltr" lang="ja">
                    {current.item.mode === "particles"
                      ? current.item.fullJp
                      : `${current.item.baseJp} → ${current.item.answerJp}`}
                  </span>
                </div>
                <p className="jpg-explain-body">
                  {locale === "en" ? current.item.explainEn : current.item.explainAr}
                </p>
              </div>

              <button type="button" className="jpp-btn-primary" onClick={handleNext}>
                <span>{d.nextQuestion}</span>
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
