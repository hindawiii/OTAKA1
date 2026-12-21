import {
  CheckCircle2,
  Clock,
  Flame,
  Gauge,
  HelpCircle,
  Lightbulb,
  Trophy,
  Volume2,
} from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { speak, speakSlow, type SpeakLang } from "@/lib/speak";
import {
  DASH_DURATION_SEC,
  type DashQuestion,
  type DuelQuestion,
  type QuoteRound,
} from "./quiz-bank";

export function DashModeView({
  currentDash,
  dashOptions,
  dashTimeLeft,
  dashFlash,
  score,
  streak,
  lang,
  onSelectAnswer,
}: {
  currentDash: DashQuestion;
  dashOptions: string[];
  dashTimeLeft: number;
  dashFlash: number | null;
  score: number;
  streak: number;
  lang: SpeakLang;
  onSelectAnswer: (idx: number) => void;
}) {
  const { dict, locale } = useI18n();
  const qm = dict.rooms.quizModal;

  return (
    <div className="lr-quiz-body">
      <div className="lr-hud-bar">
        <span className={`lr-hud-pill ${dashTimeLeft <= 10 ? "danger" : ""}`}>
          <Clock size={14} aria-hidden="true" />
          <span>{interpolate(qm.secondsShort, { sec: dashTimeLeft })}</span>
        </span>
        <span className="lr-hud-pill">
          <Trophy size={14} className="lr-icon-ink" aria-hidden="true" />
          <span>{interpolate(qm.pointsUnit, { score })}</span>
        </span>
        {streak >= 2 && (
          <span className="lr-hud-pill streak">
            <Flame size={14} aria-hidden="true" />
            <span>{interpolate(qm.streakLabel, { streak })}</span>
          </span>
        )}
      </div>

      <progress
        className="lr-timer-progress"
        max={DASH_DURATION_SEC}
        value={dashTimeLeft}
        data-urgent={dashTimeLeft <= 10 ? "true" : "false"}
        aria-label={qm.timeLeftAria}
      />

      <div className="lr-quiz-prompt">
        <span className="lr-prompt-chip">
          {locale === "en" ? currentDash.badgeEn : currentDash.badge}
        </span>
        <p>{locale === "en" ? currentDash.promptEn : currentDash.prompt}</p>
        <div className="lr-target-row">
          <button
            type="button"
            className="lr-quiz-target lr-quiz-target-xl"
            onClick={() => speak(currentDash.speakText, lang)}
            title={qm.listenTitle}
          >
            <span>{currentDash.target}</span>
            <Volume2 size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lr-mini-btn lr-slow-btn"
            onClick={() => speakSlow(currentDash.speakText, lang)}
            aria-label={qm.slowListen}
          >
            <Gauge size={14} aria-hidden="true" />
            <span>{qm.slowListen}</span>
          </button>
        </div>
      </div>

      <div className="lr-dash-options">
        {dashOptions.map((opt, i) => {
          let stateCls = "";
          if (dashFlash !== null) {
            if (i === currentDash.correctIdx) stateCls = "correct";
            else if (i === dashFlash) stateCls = "wrong";
          }
          return (
            <button
              key={`${currentDash.id}-${i}`}
              type="button"
              className={`lr-quiz-option ${stateCls}`}
              onClick={() => onSelectAnswer(i)}
              disabled={dashFlash !== null}
            >
              <span>{opt}</span>
              {dashFlash !== null && i === currentDash.correctIdx && (
                <CheckCircle2 size={16} className="lr-opt-icon" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function QuoteBuilderModeView({
  roomId,
  currentQuote,
  quoteIdx,
  totalRounds,
  bankOrder,
  pickedIndices,
  showQuoteHint,
  quoteVerdict,
  score,
  streak,
  lang,
  onToggleHint,
  onPickToken,
  onRemoveToken,
  onClearPicked,
  onCheckQuote,
  onNextQuote,
}: {
  roomId: "jp" | "en";
  currentQuote: QuoteRound;
  quoteIdx: number;
  totalRounds: number;
  bankOrder: number[];
  pickedIndices: number[];
  showQuoteHint: boolean;
  quoteVerdict: "correct" | "wrong" | null;
  score: number;
  streak: number;
  lang: SpeakLang;
  onToggleHint: () => void;
  onPickToken: (tokenIdx: number) => void;
  onRemoveToken: (slotIdx: number) => void;
  onClearPicked: () => void;
  onCheckQuote: () => void;
  onNextQuote: () => void;
}) {
  const { dict, locale } = useI18n();
  const qm = dict.rooms.quizModal;

  return (
    <div className="lr-quiz-body">
      <div className="lr-hud-bar">
        <span className="lr-hud-pill">
          <span>
            {interpolate(qm.sentenceProgress, {
              current: quoteIdx + 1,
              total: totalRounds,
            })}
          </span>
        </span>
        <span className="lr-hud-pill">
          <Trophy size={14} className="lr-icon-ink" aria-hidden="true" />
          <span>{interpolate(qm.pointsUnit, { score })}</span>
        </span>
        {streak >= 2 && (
          <span className="lr-hud-pill streak">
            <Flame size={14} aria-hidden="true" />
            <span>x{streak}</span>
          </span>
        )}
      </div>

      <div className="lr-quiz-prompt">
        <span className="lr-prompt-chip">{qm.arrangePromptChip}</span>
        <p>{locale === "en" ? currentQuote.meaningEn : currentQuote.meaningAr}</p>
        <div className="lr-quote-tools">
          <button type="button" className="lr-mini-btn" onClick={onToggleHint}>
            <Lightbulb size={14} />
            <span>{showQuoteHint ? qm.hideHint : qm.pronounceHint}</span>
          </button>
          <button
            type="button"
            className="lr-mini-btn"
            onClick={() => speak(currentQuote.speakText, lang)}
          >
            <Volume2 size={14} />
            <span>{qm.listenSentence}</span>
          </button>
          <button
            type="button"
            className="lr-mini-btn lr-slow-btn"
            onClick={() => speakSlow(currentQuote.speakText, lang)}
          >
            <Gauge size={14} aria-hidden="true" />
            <span>{qm.slowListen}</span>
          </button>
        </div>
        {showQuoteHint && (
          <div className="lr-quote-hint">
            {locale === "en" && currentQuote.translitEn
              ? currentQuote.translitEn
              : currentQuote.translit}
          </div>
        )}
      </div>

      <div
        className={`lr-quote-tray ${quoteVerdict || ""}`}
        dir="ltr"
        lang={roomId === "jp" ? "ja" : "en"}
      >
        {pickedIndices.length === 0 ? (
          <span className="lr-quote-placeholder">{qm.trayPlaceholder}</span>
        ) : (
          pickedIndices.map((tokenIdx, slotIdx) => (
            <button
              key={`slot-${tokenIdx}-${slotIdx}`}
              type="button"
              className="lr-token-chip placed"
              onClick={() => onRemoveToken(slotIdx)}
              disabled={quoteVerdict !== null}
            >
              {currentQuote.tokens[tokenIdx]}
            </button>
          ))
        )}
      </div>

      <div className="lr-quote-bank" dir="ltr" lang={roomId === "jp" ? "ja" : "en"}>
        {bankOrder.map((tokenIdx) => {
          const used = pickedIndices.includes(tokenIdx);
          return (
            <button
              key={`bank-${tokenIdx}`}
              type="button"
              className={`lr-token-chip ${used ? "used" : ""}`}
              onClick={() => onPickToken(tokenIdx)}
              disabled={used || quoteVerdict !== null}
            >
              {currentQuote.tokens[tokenIdx]}
            </button>
          );
        })}
      </div>

      {quoteVerdict === null ? (
        <div className="lr-quote-actions">
          <button
            type="button"
            className="lr-quiz-secondary"
            onClick={onClearPicked}
            disabled={pickedIndices.length === 0}
          >
            {qm.clearPick}
          </button>
          <button
            type="button"
            className="lr-quiz-next"
            onClick={onCheckQuote}
            disabled={pickedIndices.length !== currentQuote.tokens.length}
          >
            {qm.checkSentence}
          </button>
        </div>
      ) : (
        <div className="lr-quiz-feedback">
          <div className={`lr-quote-answer-box ${quoteVerdict}`} dir="ltr">
            {currentQuote.speakText}
          </div>
          <div className="lr-quiz-explain">
            <HelpCircle size={15} className="lr-icon-shrink" aria-hidden="true" />
            <span>{locale === "en" ? currentQuote.tipEn : currentQuote.tipAr}</span>
          </div>
          <button type="button" className="lr-quiz-next" onClick={onNextQuote}>
            {quoteIdx + 1 < totalRounds ? qm.nextSentence : qm.showFinalResult}
          </button>
        </div>
      )}
    </div>
  );
}

export function VocabDuelModeView({
  currentDuel,
  duelOptions,
  duelIdx,
  totalQuestions,
  duelSelected,
  score,
  streak,
  lang,
  onSelectOption,
  onNextDuel,
}: {
  currentDuel: DuelQuestion;
  duelOptions: string[];
  duelIdx: number;
  totalQuestions: number;
  duelSelected: number | null;
  score: number;
  streak: number;
  lang: SpeakLang;
  onSelectOption: (idx: number) => void;
  onNextDuel: () => void;
}) {
  const { dict, locale } = useI18n();
  const qm = dict.rooms.quizModal;

  return (
    <div className="lr-quiz-body">
      <div className="lr-hud-bar">
        <span className="lr-hud-pill">
          <span>
            {interpolate(qm.roundProgress, {
              current: duelIdx + 1,
              total: totalQuestions,
            })}
          </span>
        </span>
        <span className="lr-hud-pill">
          <Trophy size={14} className="lr-icon-ink" aria-hidden="true" />
          <span>{interpolate(qm.pointsUnit, { score })}</span>
        </span>
        {streak >= 2 && (
          <span className="lr-hud-pill streak">
            <Flame size={14} aria-hidden="true" />
            <span>x{streak}</span>
          </span>
        )}
      </div>

      <div className="lr-quiz-prompt">
        <span className="lr-prompt-chip">
          {locale === "en" ? currentDuel.categoryEn : currentDuel.category}
        </span>
        <p>{locale === "en" ? currentDuel.promptEn : currentDuel.prompt}</p>
        <div className="lr-target-row">
          <button
            type="button"
            className="lr-quiz-target"
            onClick={() => speak(currentDuel.speakText, lang)}
            title={qm.listenTitle}
          >
            <span>{currentDuel.target}</span>
            <Volume2 size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lr-mini-btn lr-slow-btn"
            onClick={() => speakSlow(currentDuel.speakText, lang)}
            aria-label={qm.slowListen}
          >
            <Gauge size={14} aria-hidden="true" />
            <span>{qm.slowListen}</span>
          </button>
        </div>
      </div>

      <div className="lr-quiz-options">
        {duelOptions.map((opt, i) => {
          let stateCls = "";
          if (duelSelected !== null) {
            if (i === currentDuel.correctIdx) stateCls = "correct";
            else if (i === duelSelected) stateCls = "wrong";
          }
          return (
            <button
              key={`${currentDuel.id}-${i}`}
              type="button"
              className={`lr-quiz-option ${stateCls}`}
              onClick={() => onSelectOption(i)}
              disabled={duelSelected !== null}
            >
              <span>{opt}</span>
              {duelSelected !== null && i === currentDuel.correctIdx && (
                <CheckCircle2 size={16} className="lr-opt-icon" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {duelSelected !== null && (
        <div className="lr-quiz-feedback">
          <div className="lr-quiz-explain">
            <HelpCircle size={15} className="lr-icon-shrink" aria-hidden="true" />
            <span>{locale === "en" ? currentDuel.explanationEn : currentDuel.explanation}</span>
          </div>
          <button type="button" className="lr-quiz-next" onClick={onNextDuel}>
            {duelIdx + 1 < totalQuestions ? qm.nextRound : qm.showFinalResult}
          </button>
        </div>
      )}
    </div>
  );
}
