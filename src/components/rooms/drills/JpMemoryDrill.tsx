import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Trophy, X } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { speak } from "@/lib/speak";
import type { JpLearningUnit, JpVocabEntry } from "../jp-units";
import { getJpUnitText } from "../jp-units";

interface MemoryCard {
  uid: string;
  pairId: string;
  side: "jp" | "match";
  label: string;
  isNumber: boolean;
  speakText: string;
}

export interface JpMemoryDrillProps {
  unit: JpLearningUnit;
  onClose: () => void;
  onComplete: (result: { matchedIds: string[]; seconds: number; moves: number }) => void;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDeck(
  unit: JpLearningUnit,
  locale: "ar" | "en",
): { deck: MemoryCard[]; ids: string[] } {
  const chosen: JpVocabEntry[] = shuffle([...unit.items]).slice(0, 6);
  const cards: MemoryCard[] = [];
  for (const item of chosen) {
    cards.push({
      uid: `${item.id}:jp`,
      pairId: item.id,
      side: "jp",
      label: item.jp,
      isNumber: false,
      speakText: item.speakText,
    });
    const isNum = Boolean(item.displayValue);
    cards.push({
      uid: `${item.id}:match`,
      pairId: item.id,
      side: "match",
      label: isNum ? (item.displayValue ?? item.jp) : locale === "en" ? item.en : item.ar,
      isNumber: isNum,
      speakText: item.speakText,
    });
  }
  return { deck: shuffle(cards), ids: chosen.map((x) => x.id) };
}

export default function JpMemoryDrill({ unit, onClose, onComplete }: JpMemoryDrillProps) {
  const { locale, dict } = useI18n();
  const d = dict.rooms.languageRoom.jpDrills;
  const unitText = getJpUnitText(unit, locale);

  const [round, setRound] = useState(() => buildDeck(unit, locale));
  const ids = round.ids;
  const deck = useMemo(() => {
    const byId = new Map(unit.items.map((item) => [item.id, item]));
    return round.deck.map((card) => {
      if (card.side === "jp" || card.isNumber) return card;
      const item = byId.get(card.pairId);
      if (!item) return card;
      return { ...card, label: locale === "en" ? item.en : item.ar };
    });
  }, [round.deck, unit.items, locale]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const startMsRef = useRef<number>(Date.now());
  const lockedRef = useRef(false);
  const flipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    startMsRef.current = Date.now();
  }, [round]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  const resetGame = () => {
    if (flipTimerRef.current !== null) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    lockedRef.current = false;
    setFlipped([]);
    setMatched([]);
    setWrongPair([]);
    setMoves(0);
    setStreak(0);
    setFinished(false);
    setRound(buildDeck(unit, locale));
  };

  const handleCardPress = (card: MemoryCard) => {
    if (lockedRef.current || finished) return;
    if (matched.includes(card.pairId) || flipped.includes(card.uid)) return;

    if (card.side === "jp") {
      speak(card.speakText, "ja-JP");
    }

    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length < 2) return;

    lockedRef.current = true;
    const first = deck.find((c) => c.uid === nextFlipped[0]);
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (first && first.pairId === card.pairId && first.side !== card.side) {
      const nextMatched = [...matched, card.pairId];
      setMatched(nextMatched);
      setStreak((s) => s + 1);
      setFlipped([]);
      lockedRef.current = false;

      if (nextMatched.length >= ids.length) {
        const elapsed = Math.max(1, Math.round((Date.now() - startMsRef.current) / 1000));
        setFinished(true);
        onComplete({ matchedIds: ids, seconds: elapsed, moves: nextMoves });
      }
    } else {
      setStreak(0);
      setWrongPair(nextFlipped);
      flipTimerRef.current = window.setTimeout(() => {
        flipTimerRef.current = null;
        setWrongPair([]);
        setFlipped([]);
        lockedRef.current = false;
      }, 650);
    }
  };

  const totalPairs = ids.length;
  const matchedPairs = matched.length;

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
            {d.memoryTitle} · {unitText.title}
          </h1>

          <span className="jpd-score-pill tabular-nums" dir="ltr">
            {matchedPairs}/{totalPairs}
          </span>
        </div>

        <div
          className="jpd-segments"
          style={{ gridTemplateColumns: `repeat(${Math.max(1, totalPairs)}, minmax(0, 1fr))` }}
          role="progressbar"
          aria-valuenow={matchedPairs}
          aria-valuemin={0}
          aria-valuemax={totalPairs}
        >
          {Array.from({ length: totalPairs }).map((_, i) => (
            <span key={i} className={`jpd-seg ${i < matchedPairs ? "filled" : ""}`} />
          ))}
        </div>

        <div className="jpd-meta-row">
          <span className="jpd-instruction">{d.memoryInstruction}</span>
          <span className="jpd-streak-pill tabular-nums">
            {interpolate(d.streakLabel, { count: streak })}
          </span>
        </div>
      </header>

      {finished ? (
        <section className="jpd-result-card">
          <Trophy size={32} className="jpd-result-trophy" aria-hidden="true" />
          <h2 className="jpd-result-title">{d.finishTitle}</h2>
          <div className="jpd-result-score tabular-nums" dir="ltr">
            {matchedPairs}/{totalPairs}
          </div>
          <p className="jpd-result-sub tabular-nums">
            {interpolate(d.movesLabel, { count: moves })}
          </p>
          <div className="jpd-actions-row">
            <button type="button" className="jpp-btn-secondary" onClick={resetGame}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>{d.replayBtn}</span>
            </button>
            <button type="button" className="jpp-btn-primary" onClick={onClose}>
              <span>{d.backToHubBtn}</span>
            </button>
          </div>
        </section>
      ) : (
        <div className="jpd-memory-grid">
          {deck.map((card) => {
            const isMatched = matched.includes(card.pairId);
            const isWrong = wrongPair.includes(card.uid);
            const isFlipped = flipped.includes(card.uid);
            const revealed = isMatched || isFlipped || isWrong;

            return (
              <button
                key={card.uid}
                type="button"
                aria-label={revealed ? card.label : d.flippedCardAria}
                aria-pressed={revealed}
                className={`jpd-mem-card ${
                  isMatched
                    ? "is-matched"
                    : isWrong
                      ? "is-wrong"
                      : isFlipped
                        ? "is-flipped"
                        : "face-down"
                }`}
                onClick={() => handleCardPress(card)}
              >
                {revealed ? (
                  <>
                    {(isMatched || isFlipped) && (
                      <span
                        className={`jpd-mem-dot ${isMatched ? "matched" : "flipped"}`}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      dir={card.side === "jp" || card.isNumber ? "ltr" : undefined}
                      lang={card.side === "jp" ? "ja" : undefined}
                      className={
                        card.side === "jp"
                          ? "jpd-mem-jp"
                          : card.isNumber
                            ? "jpd-mem-num tabular-nums"
                            : "jpd-mem-meaning"
                      }
                    >
                      {card.label}
                    </span>
                  </>
                ) : (
                  <span className="jpd-mem-diamond" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
