import {
  Award,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Trophy,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { speak, type SpeakLang } from "@/lib/speak";
import type { DiscoveryItem, GameMode } from "./quiz-bank";

export type QuizModeMeta = {
  title: string;
  subtitle: string;
  badge: string;
  icon: LucideIcon;
};

export function QuizLobbyView({
  modeMeta,
  bests,
  onStartMode,
}: {
  modeMeta: Record<GameMode, QuizModeMeta>;
  bests: Record<GameMode, number>;
  onStartMode: (mode: GameMode) => void;
}) {
  const { dict } = useI18n();
  const qm = dict.rooms.quizModal;

  return (
    <div className="lr-arena-lobby">
      <p className="lr-arena-intro">{qm.lobbyIntro}</p>

      <div className="lr-arena-grid">
        {(["kana_dash", "quote_builder", "vocab_duel"] as GameMode[]).map((modeKey) => {
          const info = modeMeta[modeKey];
          const Icon = info.icon;
          const modeBest = bests[modeKey];
          return (
            <button
              key={modeKey}
              type="button"
              className="lr-arena-card"
              onClick={() => onStartMode(modeKey)}
            >
              <div className="lr-arena-card-top">
                <span className="lr-arena-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span className="lr-arena-badge">{info.badge}</span>
              </div>
              <div className="lr-arena-card-title">{info.title}</div>
              <p className="lr-arena-card-sub">{info.subtitle}</p>
              <div className="lr-arena-card-foot">
                <span className="lr-arena-best">
                  <Trophy size={13} aria-hidden="true" />
                  <span>{interpolate(qm.bestLabel, { score: modeBest })}</span>
                </span>
                <span className="lr-arena-play">{qm.playNow}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function QuizResultsView({
  modeTitle,
  score,
  accuracyPct,
  maxStreak,
  newlyPracticedCount = 0,
  isNewRecord,
  discoveries,
  lang,
  onReplay,
  onChooseAnother,
}: {
  modeTitle: string;
  score: number;
  accuracyPct: number;
  maxStreak: number;
  newlyPracticedCount?: number;
  isNewRecord: boolean;
  discoveries: DiscoveryItem[];
  lang: SpeakLang;
  onReplay: () => void;
  onChooseAnother: () => void;
}) {
  const { dict, locale } = useI18n();
  const qm = dict.rooms.quizModal;

  return (
    <div className="lr-quiz-result">
      <div className="lr-result-hero">
        <Award size={46} className="lr-quiz-trophy" aria-hidden="true" />
        {isNewRecord && <span className="lr-new-record-badge">{qm.newRecord}</span>}
        <h3>{qm.wellDoneTitle}</h3>
        <p>{modeTitle}</p>
        {newlyPracticedCount > 0 && (
          <div className="lr-sync-badge">
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>{interpolate(qm.curriculumSyncedNote, { count: newlyPracticedCount })}</span>
          </div>
        )}
      </div>

      <div className="lr-result-stats">
        <div className="lr-stat-box">
          <span className="lr-stat-label">{qm.scoreLabel}</span>
          <strong className="lr-stat-val lr-stat-val-accent">{score}</strong>
        </div>
        <div className="lr-stat-box">
          <span className="lr-stat-label">{qm.accuracyLabel}</span>
          <strong className="lr-stat-val">{accuracyPct}%</strong>
        </div>
        <div className="lr-stat-box">
          <span className="lr-stat-label">{qm.maxStreakLabel}</span>
          <strong className="lr-stat-val">x{maxStreak}</strong>
        </div>
      </div>

      {discoveries.length > 0 && (
        <div className="lr-discoveries">
          <div className="lr-discoveries-head">
            <BookOpen size={15} className="lr-icon-ink" aria-hidden="true" />
            <span>{interpolate(qm.quickReview, { count: discoveries.length })}</span>
          </div>
          <div className="lr-discoveries-list">
            {discoveries.slice(0, 8).map((item, idx) => (
              <button
                key={`${item.native}-${idx}`}
                type="button"
                className={`lr-discovery-row ${item.correct ? "ok" : "miss"}`}
                onClick={() => speak(item.speakText, lang)}
              >
                <div className="lr-discovery-main">
                  <span className="lr-discovery-native">
                    {locale === "en" && item.nativeEn ? item.nativeEn : item.native}
                  </span>
                  <span className="lr-discovery-meaning">
                    {locale === "en" && item.meaningEn ? item.meaningEn : item.meaning}
                  </span>
                </div>
                <Volume2 size={15} className="lr-icon-ink" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="lr-result-actions">
        <button type="button" className="lr-quiz-restart" onClick={onReplay}>
          <RotateCcw size={16} aria-hidden="true" />
          <span>{qm.replaySame}</span>
        </button>
        <button type="button" className="lr-quiz-secondary" onClick={onChooseAnother}>
          <span>{qm.chooseAnother}</span>
        </button>
      </div>
    </div>
  );
}
