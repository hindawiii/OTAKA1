import { useMemo, useState } from "react";
import { Activity, ArrowLeft, ArrowRight, Mic, PenTool } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { loadJpMistakeIds } from "@/lib/jp-game-deck";
import { getJpSrsStats, loadJpSrsMap, type SrsMap } from "@/lib/jp-srs";
import type { StrokeDeckKind } from "@/lib/jp-strokes";
import {
  loadRoomProgress,
  loadUnitDrillRecords,
  markItemPracticed,
  saveRoomProgress,
  saveUnitDrillRecord,
  toggleItemPracticed,
  type RoomProgressState,
  type UnitDrillRecordMap,
} from "@/lib/language-progress";
import { getRoomCurriculumTotals } from "./language-curriculum";
import { getJpUnitById } from "./jp-units";
import LanguageRoomContent, { AiGenerator, LanguageCoach } from "./LanguageRoomContent";
import JpPathHub from "./JpPathHub";
import JpUnitVocabView from "./JpUnitVocabView";
import JpPracticeHub, { type JpPracticeMode } from "./JpPracticeHub";
import JpMemoryDrill from "./drills/JpMemoryDrill";
import JpWritingDrill from "./drills/JpWritingDrill";
import JpQuizDrill from "./drills/JpQuizDrill";
import JpSrsReviewDrill from "./drills/JpSrsReviewDrill";
import JpStrokeCanvasDrill from "./drills/JpStrokeCanvasDrill";
import JpGrammarDrill from "./drills/JpGrammarDrill";
import JpShadowingDrill from "./drills/JpShadowingDrill";
import type { GrammarDrillMode } from "@/lib/jp-grammar-drills";
import "./jp-room.css";

const CONJUGATION_DRILL_UNIT_IDS = new Set([
  "verbs_n5",
  "verbs_daily_n5",
  "verbs_comm_n5",
  "adjectives_n5",
  "adjectives_more_n5",
]);

type JpView =
  | { kind: "hub" }
  | { kind: "srs" }
  | { kind: "ai" }
  | {
      kind: "stroke_trace";
      deck: StrokeDeckKind;
      itemId?: string;
      returnTo:
        | { kind: "hub" }
        | { kind: "kana"; focus: "hiragana" | "katakana" }
        | { kind: "unit"; unitId: string }
        | { kind: "practice"; unitId: string };
    }
  | { kind: "kana"; focus: "hiragana" | "katakana" }
  | { kind: "grammar" }
  | {
      kind: "grammar_drill";
      mode: GrammarDrillMode;
      returnTo:
        | { kind: "hub" }
        | { kind: "grammar" }
        | { kind: "unit"; unitId: string }
        | { kind: "practice"; unitId: string };
    }
  | { kind: "shadowing"; returnTo: { kind: "hub" } | { kind: "grammar" } }
  | { kind: "unit"; unitId: string }
  | { kind: "practice"; unitId: string }
  | { kind: "drill"; unitId: string; mode: JpPracticeMode };

interface JapaneseLearningRoomProps {
  color: string;
  colorAlt: string;
  inkColor: string;
}

export default function JapaneseLearningRoom({
  color,
  colorAlt,
  inkColor,
}: JapaneseLearningRoomProps) {
  const { dir, dict } = useI18n();
  const lr = dict.rooms.languageRoom;
  const [view, setView] = useState<JpView>({ kind: "hub" });
  const [progress, setProgress] = useState<RoomProgressState>(() => loadRoomProgress("jp"));
  const [drillRecords, setDrillRecords] = useState<UnitDrillRecordMap>(() =>
    loadUnitDrillRecords("jp"),
  );
  const [srsMap, setSrsMap] = useState<SrsMap>(() => loadJpSrsMap());
  const [mistakeIds, setMistakeIds] = useState<string[]>(() => loadJpMistakeIds());
  const [lastUnitId, setLastUnitId] = useState<string>("time");
  const [grammarSubTab, setGrammarSubTab] = useState<number>(1);

  const totals = useMemo(() => getRoomCurriculumTotals("jp"), []);
  const practicedSet = useMemo(() => new Set(progress.practicedIds), [progress.practicedIds]);
  const mistakeSet = useMemo(() => new Set(mistakeIds), [mistakeIds]);

  const srsStats = useMemo(
    () =>
      getJpSrsStats({
        practicedIds: practicedSet,
        mistakeIds: mistakeSet,
        srsMap,
      }),
    [practicedSet, mistakeSet, srsMap],
  );

  const hiraganaDone = useMemo(
    () =>
      progress.practicedIds.filter((id) => id.startsWith("jp:h:") || id.startsWith("jp:d:")).length,
    [progress.practicedIds],
  );
  const katakanaDone = useMemo(
    () =>
      progress.practicedIds.filter((id) => id.startsWith("jp:k:") || id.startsWith("jp:kc:"))
        .length,
    [progress.practicedIds],
  );
  const grammarDone = useMemo(
    () => [...totals.sentenceIds, ...totals.grammarIds].filter((id) => practicedSet.has(id)).length,
    [totals.sentenceIds, totals.grammarIds, practicedSet],
  );
  const grammarTotal = totals.sentenceIds.length + totals.grammarIds.length;

  const refreshProgress = () => {
    setProgress(loadRoomProgress("jp"));
    setDrillRecords(loadUnitDrillRecords("jp"));
    setSrsMap(loadJpSrsMap());
    setMistakeIds(loadJpMistakeIds());
  };

  const handleBackToHub = () => {
    refreshProgress();
    setView({ kind: "hub" });
  };

  const handleToggleKnown = (itemId: string) => {
    setProgress((prev) => {
      const next = toggleItemPracticed(prev, itemId);
      saveRoomProgress("jp", next);
      return next;
    });
  };

  const markIdsPracticed = (ids: string[]) => {
    if (ids.length === 0) return;
    setProgress((prev) => {
      let next = prev;
      for (const id of ids) {
        next = markItemPracticed(next, id);
      }
      if (next !== prev) {
        saveRoomProgress("jp", next);
      }
      return next;
    });
  };

  const renderHub = () => (
    <JpPathHub
      practicedIds={practicedSet}
      hiraganaDone={hiraganaDone}
      katakanaDone={katakanaDone}
      grammarDone={grammarDone}
      grammarTotal={grammarTotal}
      activeUnitId={lastUnitId}
      srsStats={srsStats}
      onOpenKana={(focus) => setView({ kind: "kana", focus })}
      onOpenGrammar={() => {
        setGrammarSubTab(1);
        setView({ kind: "grammar" });
      }}
      onOpenUnit={(unitId) => {
        setLastUnitId(unitId);
        setView({ kind: "unit", unitId });
      }}
      onOpenSrs={() => setView({ kind: "srs" })}
      onOpenAiCoach={() => setView({ kind: "ai" })}
      onOpenShadowing={() => setView({ kind: "shadowing", returnTo: { kind: "hub" } })}
    />
  );

  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

  if (view.kind === "srs") {
    return <JpSrsReviewDrill onClose={handleBackToHub} onReviewed={refreshProgress} />;
  }

  if (view.kind === "stroke_trace") {
    return (
      <JpStrokeCanvasDrill
        initialDeck={view.deck}
        initialItemId={view.itemId}
        practicedIds={practicedSet}
        onPracticeItem={(id) => markIdsPracticed([id])}
        onClose={() => {
          refreshProgress();
          setView(view.returnTo);
        }}
      />
    );
  }

  if (view.kind === "grammar_drill") {
    return (
      <JpGrammarDrill
        initialMode={view.mode}
        mistakeIds={mistakeSet}
        onClose={() => {
          refreshProgress();
          setView(view.returnTo);
        }}
        onComplete={({ mode, solvedIds, score, total }) => {
          markIdsPracticed(solvedIds);
          const pct = total > 0 ? Math.round((score / total) * 100) : 0;
          const recordKey = mode === "particles" ? "grammar_particles" : "grammar_conjugation";
          const nextRecords = saveUnitDrillRecord("jp", recordKey, { testBestPct: pct });
          setDrillRecords(nextRecords);
        }}
      />
    );
  }

  if (view.kind === "shadowing") {
    return (
      <JpShadowingDrill
        practicedIds={practicedSet}
        onPracticeIds={(ids) => markIdsPracticed(ids)}
        onClose={() => {
          refreshProgress();
          setView(view.returnTo);
        }}
      />
    );
  }

  if (view.kind === "ai") {
    return (
      <div className="jpr-shell room-theme-jp">
        <div className="jpr-subview-bar">
          <button
            type="button"
            className="jpr-icon-btn"
            aria-label={lr.jpHub.backAria}
            onClick={handleBackToHub}
          >
            <BackIcon size={19} aria-hidden="true" />
          </button>
          <span className="jpr-page-title">{lr.jpHub.aiCoachCardTitle}</span>
          <span className="jpr-count-pill" dir="ltr">
            N5
          </span>
        </div>

        <LanguageCoach roomId="jp" lang="ja-JP" />
        <AiGenerator roomId="jp" lang="ja-JP" />
      </div>
    );
  }

  if (view.kind === "kana") {
    return (
      <div className="jpr-shell">
        <div className="jpr-subview-bar">
          <button
            type="button"
            className="jpr-icon-btn"
            aria-label={lr.jpHub.backAria}
            onClick={handleBackToHub}
          >
            <BackIcon size={19} aria-hidden="true" />
          </button>
          <span className="jpr-page-title">
            {view.focus === "hiragana" ? lr.jpHub.hiraganaTitle : lr.jpHub.katakanaTitle}
          </span>
          <span className="jpr-count-pill tabular-nums" dir="ltr">
            {view.focus === "hiragana" ? hiraganaDone : katakanaDone} / 104
          </span>
        </div>

        <button
          type="button"
          className="jpk-entry-banner"
          onClick={() =>
            setView({
              kind: "stroke_trace",
              deck: view.focus,
              returnTo: { kind: "kana", focus: view.focus },
            })
          }
        >
          <span className="jpp-vocab-lead">
            <PenTool size={17} className="jpp-vocab-icon" aria-hidden="true" />
            <span>{lr.jpStroke.openKanaCanvasCta}</span>
          </span>
          <span className="jpk-entry-meta" dir="ltr">
            Canvas
          </span>
        </button>

        <LanguageRoomContent
          roomId="jp"
          tab={0}
          color={color}
          colorAlt={colorAlt}
          inkColor={inkColor}
        />
      </div>
    );
  }

  if (view.kind === "grammar") {
    return (
      <div className="jpr-shell">
        <div className="jpr-subview-bar">
          <button
            type="button"
            className="jpr-icon-btn"
            aria-label={lr.jpHub.backAria}
            onClick={handleBackToHub}
          >
            <BackIcon size={19} aria-hidden="true" />
          </button>
          <span className="jpr-page-title">{lr.jpHub.grammarCardTitle}</span>
          <span className="jpr-count-pill tabular-nums" dir="ltr">
            {grammarDone} / {grammarTotal}
          </span>
        </div>

        <section className="jpr-hub-tools" aria-label={lr.jpGrammarDrill.title}>
          <button
            type="button"
            className="jpr-tool-card tone-teal"
            onClick={() =>
              setView({
                kind: "grammar_drill",
                mode: "particles",
                returnTo: { kind: "grammar" },
              })
            }
          >
            <div className="jpr-tool-top">
              <span className="jpr-unit-badge tone-teal" dir="ltr" lang="ja">
                は
              </span>
              <span className="jpr-tool-meta" dir="ltr" lang="ja">
                助詞
              </span>
            </div>
            <div className="jpr-tool-body">
              <span className="jpr-tool-title">{lr.jpGrammarDrill.modes.particles}</span>
              <span className="jpr-tool-sub">{lr.jpGrammarDrill.particleCardSub}</span>
            </div>
          </button>

          <button
            type="button"
            className="jpr-tool-card tone-coral"
            onClick={() =>
              setView({
                kind: "grammar_drill",
                mode: "conjugation",
                returnTo: { kind: "grammar" },
              })
            }
          >
            <div className="jpr-tool-top">
              <span className="jpr-unit-badge tone-active">
                <Activity size={17} aria-hidden="true" />
              </span>
              <span className="jpr-tool-meta" dir="ltr" lang="ja">
                活用
              </span>
            </div>
            <div className="jpr-tool-body">
              <span className="jpr-tool-title">{lr.jpGrammarDrill.modes.conjugation}</span>
              <span className="jpr-tool-sub">{lr.jpGrammarDrill.conjugationCardSub}</span>
            </div>
          </button>
        </section>

        <button
          type="button"
          className="jpk-entry-banner"
          onClick={() =>
            setView({
              kind: "shadowing",
              returnTo: { kind: "grammar" },
            })
          }
        >
          <span className="jpp-vocab-lead">
            <Mic size={17} className="jpp-vocab-icon" aria-hidden="true" />
            <span>{lr.jpShadowing.openCta}</span>
          </span>
          <span className="jpk-entry-meta" dir="ltr">
            Shadowing
          </span>
        </button>

        <div className="jpr-switcher" role="tablist" aria-label={lr.jpHub.grammarCardTitle}>
          {[
            { idx: 1, label: dict.rooms.catalog.jp.tabs[1] ?? "Phrases" },
            { idx: 2, label: dict.rooms.catalog.jp.tabs[2] ?? "Grammar" },
            { idx: 3, label: dict.rooms.catalog.jp.tabs[3] ?? "Progress" },
          ].map((t) => (
            <button
              key={t.idx}
              type="button"
              role="tab"
              aria-selected={grammarSubTab === t.idx}
              className={`jpr-switcher-tab ${grammarSubTab === t.idx ? "active" : ""}`}
              onClick={() => setGrammarSubTab(t.idx)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <LanguageRoomContent
          roomId="jp"
          tab={grammarSubTab}
          color={color}
          colorAlt={colorAlt}
          inkColor={inkColor}
        />
      </div>
    );
  }

  if (view.kind === "unit") {
    const unit = getJpUnitById(view.unitId);
    if (!unit) return renderHub();

    return (
      <JpUnitVocabView
        unit={unit}
        practicedIds={practicedSet}
        onBack={handleBackToHub}
        onToggleKnown={handleToggleKnown}
        onOpenPractice={(unitId) => setView({ kind: "practice", unitId })}
        onOpenStrokeCanvas={
          unit.domainId === "kanji" || unit.phase === "kanji"
            ? (itemId) =>
                setView({
                  kind: "stroke_trace",
                  deck: "kanji",
                  itemId: itemId ?? unit.items[0]?.id,
                  returnTo: { kind: "unit", unitId: unit.id },
                })
            : undefined
        }
        onOpenConjugationDrill={
          CONJUGATION_DRILL_UNIT_IDS.has(unit.id)
            ? () =>
                setView({
                  kind: "grammar_drill",
                  mode: "conjugation",
                  returnTo: { kind: "unit", unitId: unit.id },
                })
            : undefined
        }
      />
    );
  }

  if (view.kind === "practice") {
    const unit = getJpUnitById(view.unitId);
    if (!unit) return renderHub();

    const doneCount = unit.items.filter((item) => practicedSet.has(item.id)).length;
    return (
      <JpPracticeHub
        unit={unit}
        doneCount={doneCount}
        drillRecord={drillRecords[unit.id]}
        onClose={() => setView({ kind: "unit", unitId: unit.id })}
        onOpenVocabulary={() => setView({ kind: "unit", unitId: unit.id })}
        onSelectMode={(mode) => setView({ kind: "drill", unitId: unit.id, mode })}
        onOpenStrokeCanvas={
          unit.domainId === "kanji" || unit.phase === "kanji"
            ? () =>
                setView({
                  kind: "stroke_trace",
                  deck: "kanji",
                  itemId: unit.items[0]?.id,
                  returnTo: { kind: "practice", unitId: unit.id },
                })
            : undefined
        }
        onOpenConjugationDrill={
          CONJUGATION_DRILL_UNIT_IDS.has(unit.id)
            ? () =>
                setView({
                  kind: "grammar_drill",
                  mode: "conjugation",
                  returnTo: { kind: "practice", unitId: unit.id },
                })
            : undefined
        }
      />
    );
  }

  if (view.kind === "drill") {
    const unit = getJpUnitById(view.unitId);
    if (!unit) return renderHub();

    const handleCloseDrill = () => {
      refreshProgress();
      setView({ kind: "practice", unitId: unit.id });
    };

    if (view.mode === "memory") {
      return (
        <JpMemoryDrill
          unit={unit}
          onClose={handleCloseDrill}
          onComplete={({ matchedIds, seconds, moves }) => {
            markIdsPracticed(matchedIds);
            const nextRecords = saveUnitDrillRecord("jp", unit.id, {
              memoryBestSeconds: seconds,
              memoryBestMoves: moves,
            });
            setDrillRecords(nextRecords);
          }}
        />
      );
    }

    if (view.mode === "writing") {
      return (
        <JpWritingDrill
          unit={unit}
          onClose={handleCloseDrill}
          onComplete={(solvedIds) => {
            markIdsPracticed(solvedIds);
          }}
        />
      );
    }

    return (
      <JpQuizDrill
        kind={view.mode}
        unit={unit}
        onClose={handleCloseDrill}
        onComplete={({ kind, correctIds, score, total, secondsUsed }) => {
          markIdsPracticed(correctIds);
          if (kind === "speed") {
            const nextRecords = saveUnitDrillRecord("jp", unit.id, {
              speedBestScore: score,
              speedBestTotal: total,
              speedBestSeconds: secondsUsed,
            });
            setDrillRecords(nextRecords);
          } else if (kind === "test") {
            const pct = total > 0 ? Math.round((score / total) * 100) : 0;
            const nextRecords = saveUnitDrillRecord("jp", unit.id, {
              testBestPct: pct,
            });
            setDrillRecords(nextRecords);
          }
        }}
      />
    );
  }

  return renderHub();
}
