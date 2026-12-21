import { useMemo, useState } from "react";
import { CheckCircle2, Eye, Gauge, RotateCcw, Trophy, Volume2, X } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { speak, speakSlow } from "@/lib/speak";
import { loadJpMistakeIds } from "@/lib/jp-game-deck";
import { loadRoomProgress } from "@/lib/language-progress";
import {
  applyJpSrsReview,
  buildJpSrsQueue,
  loadJpSrsMap,
  previewRatingIntervalLabel,
  type SrsRating,
  type SrsReviewCard,
} from "@/lib/jp-srs";

export interface JpSrsReviewDrillProps {
  onClose: () => void;
  onReviewed: () => void;
}

const RATINGS: readonly { id: SrsRating; tone: "again" | "hard" | "good" | "easy" }[] = [
  { id: "again", tone: "again" },
  { id: "hard", tone: "hard" },
  { id: "good", tone: "good" },
  { id: "easy", tone: "easy" },
];

export default function JpSrsReviewDrill({ onClose, onReviewed }: JpSrsReviewDrillProps) {
  const { locale, dict } = useI18n();
  const lr = dict.rooms.languageRoom;
  const srsText = lr.jpSrs;
  const d = lr.jpDrills;

  const [queue, setQueue] = useState<SrsReviewCard[]>(() => {
    const practiced = new Set(loadRoomProgress("jp").practicedIds);
    const mistakes = new Set(loadJpMistakeIds());
    const srsMap = loadJpSrsMap();
    return buildJpSrsQueue({ practicedIds: practiced, mistakeIds: mistakes, srsMap, maxCards: 12 });
  });

  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [retainedCount, setRetainedCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = queue[index];

  const sourceLabel = useMemo(() => {
    if (!current) return "";
    switch (current.source) {
      case "due":
        return srsText.sourceDue;
      case "mistake":
        return srsText.sourceMistake;
      case "practiced":
        return srsText.sourcePracticed;
      case "starter":
        return srsText.sourceStarter;
    }
  }, [current, srsText]);

  const handleRestart = () => {
    const practiced = new Set(loadRoomProgress("jp").practicedIds);
    const mistakes = new Set(loadJpMistakeIds());
    const srsMap = loadJpSrsMap();
    const nextQueue = buildJpSrsQueue({
      practicedIds: practiced,
      mistakeIds: mistakes,
      srsMap,
      maxCards: 12,
    });
    setQueue(nextQueue);
    setIndex(0);
    setRevealed(false);
    setReviewedCount(0);
    setRetainedCount(0);
    setFinished(false);
  };

  const handleRate = (rating: SrsRating) => {
    if (!current || !revealed) return;
    applyJpSrsReview(current.itemId, rating);
    onReviewed();

    setReviewedCount((prev) => prev + 1);
    if (rating !== "again") {
      setRetainedCount((prev) => prev + 1);
    }

    if (index + 1 >= queue.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setRevealed(false);
    }
  };

  const pct = reviewedCount > 0 ? Math.round((retainedCount / reviewedCount) * 100) : 100;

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

          <h1 className="jpd-title">{srsText.reviewTitle}</h1>

          <span className="jpd-score-pill tabular-nums" dir="ltr">
            {queue.length > 0 ? `${Math.min(index + 1, queue.length)}/${queue.length}` : "0/0"}
          </span>
        </div>

        {queue.length > 0 && (
          <div
            className="jpd-segments"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, queue.length)}, minmax(0, 1fr))`,
            }}
          >
            {queue.map((card, i) => (
              <span
                key={`${card.itemId}:${i}`}
                className={`jpd-seg ${i < index || finished ? "filled" : ""}`}
              />
            ))}
          </div>
        )}
      </header>

      {queue.length === 0 ? (
        <section className="jpd-result-card">
          <CheckCircle2 size={32} className="jpd-result-trophy" aria-hidden="true" />
          <h2 className="jpd-result-title">{srsText.allCaughtUpTitle}</h2>
          <p className="jpd-result-sub">{srsText.allCaughtUpDesc}</p>
          <button type="button" className="jpp-btn-primary" onClick={onClose}>
            <span>{d.backToHubBtn}</span>
          </button>
        </section>
      ) : finished || !current ? (
        <section className="jpd-result-card">
          <Trophy size={32} className="jpd-result-trophy" aria-hidden="true" />
          <h2 className="jpd-result-title">{srsText.completeTitle}</h2>
          <div className="jpd-result-score tabular-nums" dir="ltr">
            {pct}%
          </div>
          <p className="jpd-result-sub tabular-nums">
            {interpolate(srsText.completeSummary, {
              reviewed: reviewedCount,
              retained: retainedCount,
            })}
          </p>
          <div className="jpd-actions-row">
            <button type="button" className="jpp-btn-secondary" onClick={handleRestart}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>{srsText.reviewAgainBtn}</span>
            </button>
            <button type="button" className="jpp-btn-primary" onClick={onClose}>
              <span>{d.backToHubBtn}</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="jps-card">
          <div className="jps-meta-line">
            <span>{locale === "en" ? current.unitTitleEn : current.unitTitleAr}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" lang="ja">
              {current.unitJpLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{sourceLabel}</span>
          </div>

          <div className="jps-word" dir="ltr" lang="ja">
            {current.entry.furigana && revealed ? (
              <ruby className="jpr-ruby">
                {current.entry.jp}
                <rt>{current.entry.furigana}</rt>
              </ruby>
            ) : (
              current.entry.jp
            )}
          </div>

          <div className="jpd-audio-row">
            <button
              type="button"
              className="jpd-audio-chip"
              onClick={() => speak(current.entry.speakText, "ja-JP")}
            >
              <Volume2 size={15} aria-hidden="true" />
              <span>{d.listenButton}</span>
            </button>
            <button
              type="button"
              className="jpd-audio-chip"
              onClick={() => speakSlow(current.entry.speakText, "ja-JP")}
            >
              <Gauge size={15} aria-hidden="true" />
              <span>{d.listenSlowButton}</span>
            </button>
          </div>

          {!revealed ? (
            <button
              type="button"
              className="jpp-btn-primary jps-reveal-btn"
              onClick={() => {
                setRevealed(true);
                speak(current.entry.speakText, "ja-JP");
              }}
            >
              <Eye size={16} aria-hidden="true" />
              <span>{srsText.showAnswerBtn}</span>
            </button>
          ) : (
            <>
              <div className="jps-answer-box">
                <div className="jps-romaji" dir="ltr">
                  {current.entry.romaji}
                </div>
                <div className="jps-meaning">
                  {locale === "en" ? current.entry.en : current.entry.ar}
                </div>
                {(locale === "en" ? current.entry.noteEn : current.entry.noteAr) && (
                  <p className="jps-note">
                    {locale === "en" ? current.entry.noteEn : current.entry.noteAr}
                  </p>
                )}
              </div>

              <div className="jps-rate-prompt">{srsText.ratePrompt}</div>
              <div className="jps-rate-grid" role="group" aria-label={srsText.ratePrompt}>
                {RATINGS.map(({ id, tone }) => (
                  <button
                    key={id}
                    type="button"
                    className={`jps-rate-btn tone-${tone}`}
                    onClick={() => handleRate(id)}
                  >
                    <span className="jps-rate-label">{srsText.ratings[id]}</span>
                    <span className="jps-rate-interval tabular-nums" dir="ltr">
                      {previewRatingIntervalLabel(current.state, current.itemId, id, locale)}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
