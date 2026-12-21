import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Gauge, RotateCcw, Timer, Trophy, Volume2, X } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { speak, speakSlow } from "@/lib/speak";
import { getJpUnitText, type JpLearningUnit, type JpVocabEntry } from "../jp-units";

export type JpQuizDrillKind = "reading" | "listening" | "speed" | "test";

export interface JpQuizDrillProps {
  kind: JpQuizDrillKind;
  unit: JpLearningUnit;
  onClose: () => void;
  onComplete: (result: {
    kind: JpQuizDrillKind;
    correctIds: string[];
    score: number;
    total: number;
    secondsUsed: number;
  }) => void;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface QuestionItem {
  target: JpVocabEntry;
  options: JpVocabEntry[];
}

function buildQuestions(unit: JpLearningUnit, kind: JpQuizDrillKind): QuestionItem[] {
  const pool = shuffle([...unit.items]);
  const limit = kind === "speed" ? Math.min(12, pool.length) : Math.min(8, pool.length);
  return pool.slice(0, limit).map((target) => {
    const distractors = shuffle(unit.items.filter((x) => x.id !== target.id)).slice(0, 3);
    return {
      target,
      options: shuffle([target, ...distractors]),
    };
  });
}

export default function JpQuizDrill({ kind, unit, onClose, onComplete }: JpQuizDrillProps) {
  const { locale, dict } = useI18n();
  const d = dict.rooms.languageRoom.jpDrills;
  const unitText = getJpUnitText(unit, locale);

  const [questions, setQuestions] = useState(() => buildQuestions(unit, kind));

  const [index, setIndex] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const startRef = useRef<number>(Date.now());
  const reportedRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const correctIdsRef = useRef<string[]>(correctIds);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    correctIdsRef.current = correctIds;
  }, [correctIds]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const current = questions[index];
  const isSpeed = kind === "speed";
  const isListening = kind === "listening";

  const titleLabel =
    kind === "reading"
      ? d.readingTitle
      : kind === "listening"
        ? d.listeningTitle
        : kind === "speed"
          ? d.speedTitle
          : d.testTitle;

  const finalize = useCallback(
    (finalCorrectIds: string[]) => {
      if (reportedRef.current) return;
      reportedRef.current = true;
      const elapsed = Math.min(60, Math.max(1, Math.round((Date.now() - startRef.current) / 1000)));
      setFinished(true);
      onCompleteRef.current({
        kind,
        correctIds: finalCorrectIds,
        score: finalCorrectIds.length,
        total: questions.length,
        secondsUsed: elapsed,
      });
    },
    [kind, questions.length],
  );

  useEffect(() => {
    startRef.current = Date.now();
    reportedRef.current = false;
  }, [questions]);

  useEffect(() => {
    if (!isSpeed || finished) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isSpeed, finished, questions]);

  useEffect(() => {
    if (isSpeed && timeLeft === 0 && !finished) {
      finalize(correctIdsRef.current);
    }
  }, [isSpeed, timeLeft, finished, finalize]);

  useEffect(() => {
    if (!finished && current && isListening) {
      speak(current.target.speakText, "ja-JP");
    }
  }, [index, isListening, finished, current]);

  const handleReset = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setIndex(0);
    setPickedId(null);
    setCorrectIds([]);
    correctIdsRef.current = [];
    setFinished(false);
    setTimeLeft(60);
    setQuestions(buildQuestions(unit, kind));
  };

  const handlePick = (opt: JpVocabEntry) => {
    if (!current || pickedId !== null || finished) return;
    setPickedId(opt.id);
    const isHit = opt.id === current.target.id;
    const nextCorrect = isHit
      ? correctIds.includes(current.target.id)
        ? correctIds
        : [...correctIds, current.target.id]
      : correctIds;
    if (isHit) {
      correctIdsRef.current = nextCorrect;
      setCorrectIds(nextCorrect);
    }

    if (!isListening) {
      speak(current.target.speakText, "ja-JP");
    }

    if (isSpeed) {
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        if (index + 1 >= questions.length) {
          finalize(nextCorrect);
        } else {
          setIndex((i) => i + 1);
          setPickedId(null);
        }
      }, 360);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      finalize(correctIds);
    } else {
      setIndex((i) => i + 1);
      setPickedId(null);
    }
  };

  const pct = questions.length > 0 ? Math.round((correctIds.length / questions.length) * 100) : 0;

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
            {titleLabel} · {unitText.title}
          </h1>

          <span
            className={`jpd-score-pill tabular-nums ${isSpeed && timeLeft <= 10 ? "is-urgent" : ""}`}
            dir="ltr"
          >
            {isSpeed ? (
              <>
                <Timer size={13} aria-hidden="true" />
                <span>{timeLeft}s</span>
              </>
            ) : (
              <span>
                {Math.min(index + 1, questions.length)}/{questions.length}
              </span>
            )}
          </span>
        </div>

        <div
          className="jpd-segments"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, questions.length)}, minmax(0, 1fr))`,
          }}
        >
          {questions.map((q, i) => (
            <span
              key={q.target.id}
              className={`jpd-seg ${i < index || finished ? "filled" : ""}`}
            />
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
              score: correctIds.length,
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
            {isListening ? (
              <>
                <span className="jpd-instruction">{d.listeningTitle}</span>
                <div className="jpd-audio-row">
                  <button
                    type="button"
                    className="jpd-audio-chip"
                    onClick={() => speak(current.target.speakText, "ja-JP")}
                  >
                    <Volume2 size={16} aria-hidden="true" />
                    <span>{d.listenButton}</span>
                  </button>
                  <button
                    type="button"
                    className="jpd-audio-chip"
                    onClick={() => speakSlow(current.target.speakText, "ja-JP")}
                  >
                    <Gauge size={16} aria-hidden="true" />
                    <span>{d.listenSlowButton}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="jpd-clue-display" dir="ltr" lang="ja">
                  {current.target.furigana && kind !== "test" ? (
                    <ruby className="jpr-ruby">
                      {current.target.jp}
                      <rt>{current.target.furigana}</rt>
                    </ruby>
                  ) : (
                    current.target.jp
                  )}
                </div>
                <button
                  type="button"
                  className="jpd-audio-chip"
                  onClick={() => speak(current.target.speakText, "ja-JP")}
                >
                  <Volume2 size={15} aria-hidden="true" />
                  <span>{d.listenButton}</span>
                </button>
              </>
            )}
          </section>

          <div className="jpd-options-grid">
            {current.options.map((opt) => {
              const isSelected = pickedId === opt.id;
              const isCorrectOpt = opt.id === current.target.id;
              const reveal = pickedId !== null;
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
                  {isListening ? (
                    <>
                      <span className="jpd-option-jp" dir="ltr" lang="ja">
                        {opt.jp}
                      </span>
                      {reveal && <span>{locale === "en" ? opt.en : opt.ar}</span>}
                    </>
                  ) : opt.swatchHex ? (
                    <>
                      <span
                        className="jpd-option-swatch"
                        style={{ backgroundColor: opt.swatchHex }}
                        aria-hidden="true"
                      />
                      <span>{locale === "en" ? opt.en : opt.ar}</span>
                    </>
                  ) : opt.displayValue ? (
                    <span className="jpd-mem-num tabular-nums" dir="ltr">
                      {opt.displayValue}
                    </span>
                  ) : (
                    <span>{locale === "en" ? opt.en : opt.ar}</span>
                  )}
                </button>
              );
            })}
          </div>

          {!isSpeed && pickedId !== null && (
            <>
              <div
                className={`jpd-feedback ${pickedId === current.target.id ? "correct" : "wrong"}`}
                role="status"
              >
                <Check size={16} aria-hidden="true" />
                <span>
                  {pickedId === current.target.id
                    ? d.writingCorrect
                    : `${current.target.jp} · ${locale === "en" ? current.target.en : current.target.ar}`}
                </span>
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
