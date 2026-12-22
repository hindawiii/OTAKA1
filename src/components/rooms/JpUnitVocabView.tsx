import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Gauge,
  PenTool,
  Play,
  Volume2,
} from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { getPitchAnalysisForItem } from "@/lib/jp-pitch";
import { getVisualCueForItem } from "@/lib/jp-visual-cues";
import { speak, speakSlow } from "@/lib/speak";
import { loadRomajiPref, saveRomajiPref } from "@/lib/language-progress";
import JpPitchContour from "./JpPitchContour";
import { getJpUnitText, type JpLearningUnit, type JpVocabEntry } from "./jp-units";

type VocabFilter = "all" | "known" | "unknown";

export interface JpUnitVocabViewProps {
  unit: JpLearningUnit;
  practicedIds: ReadonlySet<string>;
  onBack: () => void;
  onToggleKnown: (itemId: string) => void;
  onOpenPractice: (unitId: string) => void;
  onOpenStrokeCanvas?: (itemId?: string) => void;
  onOpenConjugationDrill?: () => void;
}

function JpGlyph({ item, className }: { item: JpVocabEntry; className?: string }) {
  if (item.furigana) {
    return (
      <span className={className} lang="ja">
        <ruby className="jpr-ruby">
          {item.jp}
          <rt>{item.furigana}</rt>
        </ruby>
      </span>
    );
  }
  return (
    <span className={className} lang="ja">
      {item.jp}
    </span>
  );
}

export default function JpUnitVocabView({
  unit,
  practicedIds,
  onBack,
  onToggleKnown,
  onOpenPractice,
  onOpenStrokeCanvas,
  onOpenConjugationDrill,
}: JpUnitVocabViewProps) {
  const { locale, dir, dict } = useI18n();
  const lr = dict.rooms.languageRoom;
  const v = lr.jpVocab;

  const [filter, setFilter] = useState<VocabFilter>("all");
  const [showRomaji, setShowRomaji] = useState<boolean>(() => loadRomajiPref());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 1800);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    if (!copiedId) return;
    const t = window.setTimeout(() => setCopiedId(null), 1500);
    return () => window.clearTimeout(t);
  }, [copiedId]);

  const unitText = getJpUnitText(unit, locale);
  const totalCount = unit.items.length;
  const doneCount = useMemo(
    () => unit.items.reduce((sum, item) => sum + (practicedIds.has(item.id) ? 1 : 0), 0),
    [unit.items, practicedIds],
  );
  const masteryPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const firstUnknownIdx = useMemo(
    () => unit.items.findIndex((item) => !practicedIds.has(item.id)),
    [unit.items, practicedIds],
  );

  const visibleItems = useMemo(() => {
    if (filter === "known") return unit.items.filter((it) => practicedIds.has(it.id));
    if (filter === "unknown") return unit.items.filter((it) => !practicedIds.has(it.id));
    return unit.items;
  }, [unit.items, practicedIds, filter]);

  const handleToggleRomaji = () => {
    setShowRomaji((prev) => {
      const next = !prev;
      saveRomajiPref(next);
      return next;
    });
  };

  const handleCopy = async (item: JpVocabEntry) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(item.jp);
      } else {
        throw new Error("clipboard unavailable");
      }
      setCopiedId(item.id);
      setToastMsg(interpolate(v.copiedToast, { text: item.jp }));
    } catch {
      setToastMsg(item.jp);
    }
  };

  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;
  const isVisualGrid = unit.visualMode === "numbers" || unit.visualMode === "colors";

  // Cap visible thread dots at 18 so dense lists stay crisp on 360px phones
  const threadDots = unit.items.slice(0, 18);

  return (
    <div className="jpr-shell">
      {/* Header */}
      <header className="jpr-topbar">
        <div className="jpr-topbar-lead">
          <button
            type="button"
            className="jpr-icon-btn"
            aria-label={lr.jpHub.backAria}
            onClick={onBack}
          >
            <BackIcon size={19} aria-hidden="true" />
          </button>
          <div className="jpr-title-group">
            <h1 className="jpr-page-title">{unitText.title}</h1>
            <span className="jpr-page-sub tabular-nums">
              <span dir="ltr" lang="ja">
                {unit.jpLabel}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{interpolate(v.itemsCountMeta, { total: totalCount, done: doneCount })}</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={showRomaji}
          className={`jpv-romaji-pill ${showRomaji ? "is-on" : ""}`}
          onClick={handleToggleRomaji}
        >
          <span className="jpv-romaji-dot" aria-hidden="true" />
          <span dir="ltr">{v.romajiToggle}</span>
        </button>
      </header>

      {/* Unit Mastery Thread */}
      <section className="jpv-thread-card" aria-label={v.masteryThreadTitle}>
        <div className="jpv-thread-head">
          <span className="jpv-thread-label">{v.masteryThreadTitle}</span>
          <span className="jpv-thread-count tabular-nums" dir="ltr">
            {doneCount} / {totalCount} · {masteryPct}%
          </span>
        </div>

        <div
          className="jpv-thread-track"
          role="progressbar"
          aria-valuenow={masteryPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={v.masteryThreadTitle}
        >
          <span className="jpv-thread-base" aria-hidden="true" />
          <span
            className="jpv-thread-fill"
            style={{ width: `calc(${masteryPct}% - 8px)` }}
            aria-hidden="true"
          />
          {threadDots.map((item, idx) => {
            const known = practicedIds.has(item.id);
            const isCurrent = idx === firstUnknownIdx;
            return (
              <span
                key={item.id}
                className={`jpv-thread-dot ${known ? "done" : isCurrent ? "active" : ""}`}
                aria-hidden="true"
              />
            );
          })}
        </div>
      </section>

      {onOpenStrokeCanvas && (
        <button type="button" className="jpk-entry-banner" onClick={() => onOpenStrokeCanvas()}>
          <span className="jpp-vocab-lead">
            <PenTool size={17} className="jpp-vocab-icon" aria-hidden="true" />
            <span>{lr.jpStroke.openCanvasCta}</span>
          </span>
          <span className="jpk-entry-meta" dir="ltr">
            Canvas
          </span>
        </button>
      )}

      {onOpenConjugationDrill && (
        <button type="button" className="jpk-entry-banner" onClick={onOpenConjugationDrill}>
          <span className="jpp-vocab-lead">
            <Activity size={17} className="jpp-vocab-icon" aria-hidden="true" />
            <span>{lr.jpGrammarDrill.openConjugationCta}</span>
          </span>
          <span className="jpk-entry-meta" dir="ltr" lang="ja">
            活用
          </span>
        </button>
      )}

      {/* 3-Segment Mastery Filter Bar */}
      <div className="jpr-switcher" role="tablist" aria-label={v.filterAria}>
        {(
          [
            { id: "all", label: v.filterAll },
            { id: "known", label: v.filterKnown },
            { id: "unknown", label: v.filterUnknown },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            className={`jpr-switcher-tab ${filter === tab.id ? "active" : ""}`}
            onClick={() => setFilter(tab.id)}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {toastMsg && (
        <div className="jpr-inline-toast" role="status">
          <Check size={14} aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Content Area */}
      {visibleItems.length === 0 ? (
        <div className="jpv-empty">
          <h2 className="jpv-empty-title">{v.emptyFilterTitle}</h2>
          <p className="jpv-empty-desc">{v.emptyFilterDesc}</p>
          <button type="button" className="jpv-empty-btn" onClick={() => setFilter("all")}>
            {v.filterAll}
          </button>
        </div>
      ) : isVisualGrid ? (
        <div className="jpv-visual-grid">
          {visibleItems.map((item) => {
            const known = practicedIds.has(item.id);
            const copied = copiedId === item.id;
            const meaning = locale === "en" ? item.en : item.ar;

            return (
              <article key={item.id} className={`jpv-vcard ${known ? "is-known" : ""}`}>
                <div className="jpv-vcard-top">
                  <span className="jpv-vcard-meaning">{meaning}</span>
                  <span className="jpv-vcard-tag">
                    {unit.visualMode === "numbers" ? v.visualNumberLabel : v.visualColorLabel}
                  </span>
                </div>

                <div className="jpv-vcard-center">
                  {unit.visualMode === "numbers" ? (
                    <span className="jpv-vcard-num tabular-nums" dir="ltr">
                      {item.displayValue ?? item.jp}
                    </span>
                  ) : (
                    <span
                      className="jpv-color-swatch"
                      style={{ backgroundColor: item.swatchHex ?? "var(--otk-coral)" }}
                      aria-label={meaning}
                    />
                  )}
                </div>

                <div className="jpv-vcard-foot" dir="ltr">
                  <JpGlyph item={item} className="jpv-vcard-jp" />
                  {showRomaji && <span className="jpv-romaji">{item.romaji}</span>}
                </div>

                <div className="jpv-vcard-actions" role="group" aria-label={meaning}>
                  <button
                    type="button"
                    className={`jpv-cap-btn ${known ? "is-known" : ""}`}
                    aria-label={known ? v.unmarkKnownAria : v.markKnownAria}
                    aria-pressed={known}
                    onClick={() => onToggleKnown(item.id)}
                  >
                    <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="jpv-cap-btn primary-audio"
                    aria-label={v.playNormalAria}
                    onClick={() => speak(item.speakText, "ja-JP")}
                  >
                    <Volume2 size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="jpv-cap-btn"
                    aria-label={v.playSlowAria}
                    onClick={() => speakSlow(item.speakText, "ja-JP")}
                  >
                    <Gauge size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`jpv-cap-btn ${copied ? "is-copied" : ""}`}
                    aria-label={v.copyAria}
                    onClick={() => handleCopy(item)}
                  >
                    {copied ? (
                      <Check size={14} aria-hidden="true" />
                    ) : (
                      <Copy size={14} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <ul className="jpv-list">
          {visibleItems.map((item) => {
            const known = practicedIds.has(item.id);
            const copied = copiedId === item.id;
            const meaning = locale === "en" ? item.en : item.ar;
            const note = locale === "en" ? item.noteEn : item.noteAr;
            const pitch = getPitchAnalysisForItem(item.id);
            const visualCue = getVisualCueForItem(item.id);

            return (
              <li key={item.id} className={`jpv-row ${known ? "" : "is-unknown"}`}>
                <div className="jpv-row-top">
                  <div className="jpv-jp-line" dir="ltr">
                    {visualCue && (
                      <span className="jpv-cue-badge" aria-hidden="true">
                        <img
                          src={visualCue.src}
                          alt=""
                          width={26}
                          height={26}
                          loading="lazy"
                          decoding="async"
                          className="jpv-cue-img"
                        />
                      </span>
                    )}
                    <JpGlyph item={item} className="jpv-jp-text" />
                    {showRomaji && <span className="jpv-romaji">{item.romaji}</span>}
                  </div>
                  <span className={`jpv-status-dot ${known ? "known" : ""}`} aria-hidden="true" />
                </div>

                <div className="jpv-row-bottom">
                  <div className="jpv-row-meaning-wrap">
                    <div className="jpv-meaning-row">
                      <span className="jpv-meaning">{meaning}</span>
                      {item.particleHint && (
                        <span
                          className="jpv-particle-chip"
                          dir="ltr"
                          lang="ja"
                          title={lr.jpDomains.particleLabel}
                        >
                          {item.particleHint}
                        </span>
                      )}
                    </div>
                    {pitch && <JpPitchContour analysis={pitch} compact />}
                    {item.example && (
                      <div className="jpv-example-box">
                        <div className="jpv-example-head" dir="ltr">
                          <span className="jpv-example-jp" lang="ja">
                            {item.example.furigana ? (
                              <ruby className="jpr-ruby">
                                {item.example.jp}
                                <rt>{item.example.furigana}</rt>
                              </ruby>
                            ) : (
                              item.example.jp
                            )}
                          </span>
                          <button
                            type="button"
                            className="jpv-example-play"
                            aria-label={lr.jpDomains.playExampleAria}
                            onClick={() =>
                              speak(item.example?.speakText ?? item.example?.jp ?? "", "ja-JP")
                            }
                          >
                            <Volume2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                        <span className="jpv-example-meaning">
                          <strong>{lr.jpDomains.exampleLabel}</strong>{" "}
                          {locale === "en" ? item.example.en : item.example.ar}
                        </span>
                      </div>
                    )}
                    {note && (
                      <p className="jpv-note">
                        <strong>{v.notePrefix}</strong> {note}
                      </p>
                    )}
                  </div>

                  <div className="jpv-capsule" role="group" aria-label={meaning}>
                    <button
                      type="button"
                      className={`jpv-cap-btn ${known ? "is-known" : ""}`}
                      aria-label={known ? v.unmarkKnownAria : v.markKnownAria}
                      aria-pressed={known}
                      onClick={() => onToggleKnown(item.id)}
                    >
                      <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="jpv-cap-btn primary-audio"
                      aria-label={v.playNormalAria}
                      onClick={() => speak(item.speakText, "ja-JP")}
                    >
                      <Volume2 size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="jpv-cap-btn"
                      aria-label={v.playSlowAria}
                      onClick={() => speakSlow(item.speakText, "ja-JP")}
                    >
                      <Gauge size={15} aria-hidden="true" />
                    </button>
                    {onOpenStrokeCanvas && (
                      <button
                        type="button"
                        className="jpv-cap-btn"
                        aria-label={`${lr.jpStroke.openCanvasCta}: ${item.jp}`}
                        onClick={() => onOpenStrokeCanvas(item.id)}
                      >
                        <PenTool size={15} aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      className={`jpv-cap-btn ${copied ? "is-copied" : ""}`}
                      aria-label={v.copyAria}
                      onClick={() => handleCopy(item)}
                    >
                      {copied ? (
                        <Check size={15} aria-hidden="true" />
                      ) : (
                        <Copy size={15} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Sticky Bottom Practice CTA */}
      <div className="jpv-sticky-footer">
        <button type="button" className="jpv-sticky-cta" onClick={() => onOpenPractice(unit.id)}>
          <Play size={16} aria-hidden="true" />
          <span>{v.practiceUnitCta}</span>
        </button>
      </div>
    </div>
  );
}
