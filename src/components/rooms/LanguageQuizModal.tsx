import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, ChevronRight, Layers, Volume2, VolumeX, X, Zap } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { interpolate, useI18n } from "@/lib/i18n";
import { recordGameResult } from "@/lib/game-records";
import {
  buildDynamicJpDashDeck,
  loadJpMistakeIds,
  recordJpCurriculumOutcome,
} from "@/lib/jp-game-deck";
import { loadRoomProgress } from "@/lib/language-progress";
import { speak, type SpeakLang } from "@/lib/speak";
import {
  DASH_DURATION_SEC,
  EN_DASH_CARDS,
  EN_DUELS,
  EN_QUOTES,
  JP_DASH_CARDS,
  JP_DUELS,
  JP_QUOTES,
  PREF_SOUND_KEY,
  pickSessionSlice,
  readBestScore,
  scrambleTokens,
  shuffleList,
  writeBestScore,
  type DashQuestion,
  type DiscoveryItem,
  type DuelQuestion,
  type GameMode,
  type QuoteRound,
} from "./quiz/quiz-bank";
import { QuizLobbyView, QuizResultsView, type QuizModeMeta } from "./quiz/QuizLobbyAndResults";
import { DashModeView, QuoteBuilderModeView, VocabDuelModeView } from "./quiz/QuizModeViews";

export default function LanguageQuizModal({
  roomId,
  onClose,
}: {
  roomId: "jp" | "en" | "ar";
  color?: string;
  colorAlt?: string;
  inkColor?: string;
  onClose: () => void;
}) {
  const { dict, locale } = useI18n();
  const qm = dict.rooms.quizModal;

  const [activeMode, setActiveMode] = useState<GameMode | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.localStorage.getItem(PREF_SOUND_KEY) !== "false";
    } catch {
      return true;
    }
  });

  // Shared game HUD state
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [newlyPracticedCount, setNewlyPracticedCount] = useState(0);
  const [discoveries, setDiscoveries] = useState<DiscoveryItem[]>([]);
  const [bests, setBests] = useState<Record<GameMode, number>>(() => ({
    kana_dash: roomId === "jp" || roomId === "en" ? readBestScore(roomId, "kana_dash") : 0,
    quote_builder: roomId === "jp" || roomId === "en" ? readBestScore(roomId, "quote_builder") : 0,
    vocab_duel: roomId === "jp" || roomId === "en" ? readBestScore(roomId, "vocab_duel") : 0,
  }));

  // Mode 1: Dash state
  const [dashDeck, setDashDeck] = useState<DashQuestion[]>([]);
  const [dashIdx, setDashIdx] = useState(0);
  const [dashTimeLeft, setDashTimeLeft] = useState(DASH_DURATION_SEC);
  const [dashFlash, setDashFlash] = useState<number | null>(null);
  const dashTimeoutRef = useRef<number | null>(null);

  // Mode 2: Quote Builder state
  const [quoteRounds, setQuoteRounds] = useState<QuoteRound[]>(() =>
    pickSessionSlice(roomId === "jp" ? JP_QUOTES : EN_QUOTES, 8),
  );
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [bankOrder, setBankOrder] = useState<number[]>([]);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [showQuoteHint, setShowQuoteHint] = useState(false);
  const [quoteVerdict, setQuoteVerdict] = useState<"correct" | "wrong" | null>(null);
  const recentQuoteIdsRef = useRef<Set<string>>(new Set());

  // Mode 3: Vocab Duel state
  const [duelQuestions, setDuelQuestions] = useState<DuelQuestion[]>(() =>
    pickSessionSlice(roomId === "jp" ? JP_DUELS : EN_DUELS, 8),
  );
  const [duelIdx, setDuelIdx] = useState(0);
  const [duelSelected, setDuelSelected] = useState<number | null>(null);
  const recentDuelIdsRef = useRef<Set<string>>(new Set());

  useScrollLock(roomId === "jp" || roomId === "en");

  const isSupportedRoom = roomId === "jp" || roomId === "en";
  const lang: SpeakLang = roomId === "jp" ? "ja-JP" : "en-US";

  const maybeSpeak = useCallback(
    (text: string) => {
      if (!soundOn || !text) return;
      speak(text, lang);
    },
    [soundOn, lang],
  );

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(PREF_SOUND_KEY, String(next));
      } catch {
        /* ignore storage write errors */
      }
      if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

  const refreshBests = useCallback(() => {
    if (roomId !== "jp" && roomId !== "en") return;
    setBests({
      kana_dash: readBestScore(roomId, "kana_dash"),
      quote_builder: readBestScore(roomId, "quote_builder"),
      vocab_duel: readBestScore(roomId, "vocab_duel"),
    });
  }, [roomId]);

  const finishGame = useCallback(
    (mode: GameMode, finalScore: number) => {
      if (roomId !== "jp" && roomId !== "en") return;
      if (dashTimeoutRef.current !== null) {
        window.clearTimeout(dashTimeoutRef.current);
        dashTimeoutRef.current = null;
      }
      const record = writeBestScore(roomId, mode, finalScore);
      recordGameResult(roomId === "jp" ? "g_jp" : "g_en", finalScore);
      setIsNewRecord(record);
      refreshBests();
      setFinished(true);
    },
    [roomId, refreshBests],
  );

  const startMode = useCallback(
    (mode: GameMode) => {
      if (dashTimeoutRef.current !== null) {
        window.clearTimeout(dashTimeoutRef.current);
        dashTimeoutRef.current = null;
      }
      setActiveMode(mode);
      setScore(0);
      setStreak(0);
      setMaxStreak(0);
      setCorrectCount(0);
      setAnsweredCount(0);
      setFinished(false);
      setIsNewRecord(false);
      setNewlyPracticedCount(0);
      setDiscoveries([]);

      if (mode === "kana_dash") {
        let cards: DashQuestion[];
        if (roomId === "jp") {
          const practicedSet = new Set(loadRoomProgress("jp").practicedIds);
          const mistakeSet = new Set(loadJpMistakeIds());
          const dynamicDeck = buildDynamicJpDashDeck(practicedSet, mistakeSet, 32);
          cards = dynamicDeck.length > 0 ? dynamicDeck : shuffleList(JP_DASH_CARDS);
        } else {
          cards = shuffleList(EN_DASH_CARDS);
        }
        setDashDeck(cards);
        setDashIdx(0);
        setDashTimeLeft(DASH_DURATION_SEC);
        setDashFlash(null);
        if (cards[0]) {
          maybeSpeak(cards[0].speakText);
        }
      } else if (mode === "quote_builder") {
        const pool = roomId === "jp" ? JP_QUOTES : EN_QUOTES;
        const freshQuotes = pickSessionSlice(pool, 8, recentQuoteIdsRef.current);
        recentQuoteIdsRef.current = new Set(freshQuotes.map((q) => q.id));
        setQuoteRounds(freshQuotes);
        setQuoteIdx(0);
        setPickedIndices([]);
        setShowQuoteHint(false);
        setQuoteVerdict(null);
        setBankOrder(scrambleTokens(freshQuotes[0].tokens));
      } else {
        const pool = roomId === "jp" ? JP_DUELS : EN_DUELS;
        const freshDuels = pickSessionSlice(pool, 8, recentDuelIdsRef.current);
        recentDuelIdsRef.current = new Set(freshDuels.map((d) => d.id));
        setDuelQuestions(freshDuels);
        setDuelIdx(0);
        setDuelSelected(null);
      }
    },
    [roomId, maybeSpeak],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (dashTimeoutRef.current !== null) {
        window.clearTimeout(dashTimeoutRef.current);
      }
    };
  }, [onClose]);

  useEffect(() => {
    if (activeMode !== "kana_dash" || finished || !isSupportedRoom) return;
    if (dashTimeLeft <= 0) {
      finishGame("kana_dash", score);
      return;
    }
    const timer = window.setTimeout(() => {
      setDashTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [activeMode, finished, isSupportedRoom, dashTimeLeft, finishGame, score]);

  useEffect(() => {
    refreshBests();
  }, [refreshBests]);

  if (!isSupportedRoom) return null;

  const currentDash = dashDeck[dashIdx % Math.max(1, dashDeck.length)];
  const currentQuote = quoteRounds[quoteIdx];
  const currentDuel = duelQuestions[duelIdx];

  const handleDashAnswer = (optIdx: number) => {
    if (dashFlash !== null || finished || !currentDash) return;
    setDashFlash(optIdx);

    const isCorrect = optIdx === currentDash.correctIdx;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? 15 + Math.min(25, streak * 5) : 0;
    const nextScore = score + gained;

    setScore(nextScore);
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);

    if (roomId === "jp" && currentDash.curriculumId) {
      const outcome = recordJpCurriculumOutcome({
        itemId: currentDash.curriculumId,
        correct: isCorrect,
      });
      if (outcome.newlyPracticed) {
        setNewlyPracticedCount((c) => c + 1);
      }
    }

    setDiscoveries((prev) => {
      if (prev.some((d) => d.native === currentDash.target)) return prev;
      return [
        ...prev,
        {
          native: currentDash.target,
          speakText: currentDash.speakText,
          sub: (currentDash.optionsEn ?? currentDash.options)[currentDash.correctIdx],
          meaning: currentDash.meaningAr,
          meaningEn: currentDash.meaningEn,
          correct: isCorrect,
        },
      ];
    });

    dashTimeoutRef.current = window.setTimeout(() => {
      setDashFlash(null);
      const nextIdx = dashIdx + 1;
      setDashIdx(nextIdx);
      const nextCard = dashDeck[nextIdx % Math.max(1, dashDeck.length)];
      if (nextCard) maybeSpeak(nextCard.speakText);
    }, 380);
  };

  const handlePickToken = (tokenIdx: number) => {
    if (quoteVerdict !== null) return;
    if (pickedIndices.includes(tokenIdx)) return;
    setPickedIndices((prev) => [...prev, tokenIdx]);
  };

  const handleRemoveToken = (slotIdx: number) => {
    if (quoteVerdict !== null) return;
    setPickedIndices((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  const handleCheckQuote = () => {
    if (!currentQuote || quoteVerdict !== null) return;
    if (pickedIndices.length !== currentQuote.tokens.length) return;

    const assembled = pickedIndices.map((i) => currentQuote.tokens[i]).join(" ");
    const targetSentence = currentQuote.tokens.join(" ");
    const isCorrect = assembled === targetSentence;

    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? 30 + Math.min(20, streak * 5) : 0;

    setQuoteVerdict(isCorrect ? "correct" : "wrong");
    setScore((s) => s + gained);
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);

    maybeSpeak(currentQuote.speakText);

    setDiscoveries((prev) => [
      ...prev,
      {
        native: currentQuote.speakText,
        speakText: currentQuote.speakText,
        sub: currentQuote.translit,
        meaning: currentQuote.meaningAr,
        meaningEn: currentQuote.meaningEn,
        correct: isCorrect,
      },
    ]);
  };

  const handleNextQuote = () => {
    const nextIdx = quoteIdx + 1;
    if (nextIdx >= quoteRounds.length) {
      finishGame("quote_builder", score);
      return;
    }
    setQuoteIdx(nextIdx);
    setPickedIndices([]);
    setShowQuoteHint(false);
    setQuoteVerdict(null);
    setBankOrder(scrambleTokens(quoteRounds[nextIdx].tokens));
  };

  const handleDuelSelect = (optIdx: number) => {
    if (duelSelected !== null || !currentDuel) return;
    setDuelSelected(optIdx);

    const isCorrect = optIdx === currentDuel.correctIdx;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? 20 + Math.min(20, streak * 5) : 0;

    setScore((s) => s + gained);
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);

    maybeSpeak(currentDuel.speakText);

    setDiscoveries((prev) => [
      ...prev,
      {
        native: currentDuel.discovery,
        nativeEn: currentDuel.discoveryEn,
        speakText: currentDuel.speakText,
        sub: currentDuel.category,
        meaning: currentDuel.explanation,
        meaningEn: currentDuel.explanationEn,
        correct: isCorrect,
      },
    ]);
  };

  const handleNextDuel = () => {
    const nextIdx = duelIdx + 1;
    if (nextIdx >= duelQuestions.length) {
      finishGame("vocab_duel", score);
      return;
    }
    setDuelIdx(nextIdx);
    setDuelSelected(null);
  };

  const modeMeta: Record<GameMode, QuizModeMeta> = {
    kana_dash: {
      title: roomId === "jp" ? qm.modes.kana_dash.jpTitle : qm.modes.kana_dash.enTitle,
      subtitle: roomId === "jp" ? qm.modes.kana_dash.jpSubtitle : qm.modes.kana_dash.enSubtitle,
      badge: qm.modes.kana_dash.badge,
      icon: Zap,
    },
    quote_builder: {
      title: qm.modes.quote_builder.title,
      subtitle: qm.modes.quote_builder.subtitle,
      badge: interpolate(qm.modes.quote_builder.badge, { count: quoteRounds.length }),
      icon: Layers,
    },
    vocab_duel: {
      title: qm.modes.vocab_duel.title,
      subtitle: qm.modes.vocab_duel.subtitle,
      badge: interpolate(qm.modes.vocab_duel.badge, { count: duelQuestions.length }),
      icon: BookOpen,
    },
  };

  const accuracyPct = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const dashOptions =
    (currentDash && locale === "en" && currentDash.optionsEn
      ? currentDash.optionsEn
      : currentDash?.options) ?? [];
  const duelOptions =
    (currentDuel && locale === "en" && currentDuel.optionsEn
      ? currentDuel.optionsEn
      : currentDuel?.options) ?? [];

  const modalNode = (
    <div className="lr-quiz-backdrop" onClick={onClose}>
      <div
        className={`lr-quiz-modal room-theme-${roomId}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={roomId === "jp" ? qm.jpArenaAria : qm.enArenaAria}
      >
        <div className="lr-quiz-head">
          <div className="lr-quiz-head-start">
            {activeMode && (
              <button
                type="button"
                className="lr-quiz-icon-btn"
                onClick={() => {
                  if (dashTimeoutRef.current !== null) {
                    window.clearTimeout(dashTimeoutRef.current);
                    dashTimeoutRef.current = null;
                  }
                  setActiveMode(null);
                  setFinished(false);
                }}
                aria-label={qm.backToGamesAria}
                title={qm.changeGameTitle}
              >
                <ChevronRight size={18} className="ogd-rtl-flip" />
              </button>
            )}
            <div className="lr-quiz-title">
              <Zap size={18} aria-hidden="true" />
              <span>
                {activeMode
                  ? modeMeta[activeMode].title
                  : roomId === "jp"
                    ? qm.jpArenaTitle
                    : qm.enArenaTitle}
              </span>
            </div>
          </div>

          <div className="lr-quiz-head-actions">
            <button
              type="button"
              className={`lr-quiz-icon-btn ${soundOn ? "active" : ""}`}
              onClick={toggleSound}
              aria-label={soundOn ? qm.muteAria : qm.unmuteAria}
              title={soundOn ? qm.soundOnTitle : qm.soundOffTitle}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button
              type="button"
              className="lr-quiz-icon-btn"
              onClick={onClose}
              aria-label={qm.closeAria}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {!activeMode && <QuizLobbyView modeMeta={modeMeta} bests={bests} onStartMode={startMode} />}

        {activeMode && finished && (
          <QuizResultsView
            modeTitle={modeMeta[activeMode].title}
            score={score}
            accuracyPct={accuracyPct}
            maxStreak={maxStreak}
            newlyPracticedCount={newlyPracticedCount}
            isNewRecord={isNewRecord}
            discoveries={discoveries}
            lang={lang}
            onReplay={() => startMode(activeMode)}
            onChooseAnother={() => {
              setActiveMode(null);
              setFinished(false);
            }}
          />
        )}

        {activeMode === "kana_dash" && !finished && currentDash && (
          <DashModeView
            currentDash={currentDash}
            dashOptions={dashOptions}
            dashTimeLeft={dashTimeLeft}
            dashFlash={dashFlash}
            score={score}
            streak={streak}
            lang={lang}
            onSelectAnswer={handleDashAnswer}
          />
        )}

        {activeMode === "quote_builder" && !finished && currentQuote && (
          <QuoteBuilderModeView
            roomId={roomId}
            currentQuote={currentQuote}
            quoteIdx={quoteIdx}
            totalRounds={quoteRounds.length}
            bankOrder={bankOrder}
            pickedIndices={pickedIndices}
            showQuoteHint={showQuoteHint}
            quoteVerdict={quoteVerdict}
            score={score}
            streak={streak}
            lang={lang}
            onToggleHint={() => setShowQuoteHint((h) => !h)}
            onPickToken={handlePickToken}
            onRemoveToken={handleRemoveToken}
            onClearPicked={() => setPickedIndices([])}
            onCheckQuote={handleCheckQuote}
            onNextQuote={handleNextQuote}
          />
        )}

        {activeMode === "vocab_duel" && !finished && currentDuel && (
          <VocabDuelModeView
            currentDuel={currentDuel}
            duelOptions={duelOptions}
            duelIdx={duelIdx}
            totalQuestions={duelQuestions.length}
            duelSelected={duelSelected}
            score={score}
            streak={streak}
            lang={lang}
            onSelectOption={handleDuelSelect}
            onNextDuel={handleNextDuel}
          />
        )}
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modalNode, document.body);
}
