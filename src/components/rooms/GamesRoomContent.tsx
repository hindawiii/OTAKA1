import { type ComponentType, useEffect, useMemo, useState } from "react";
import {
  Drama,
  Ear,
  Grid2x2,
  Languages,
  MessageSquareQuote,
  Play,
  Sparkles,
  Trophy,
} from "lucide-react";
import GuessCharacterGame from "./GuessCharacterGame";
import WhoSaidItGame from "./WhoSaidItGame";
import LanguageQuizModal from "./LanguageQuizModal";
import ListenPickGame from "./ListenPickGame";
import AudioMatchGame from "./AudioMatchGame";
import { GAMES, localizeGameMeta, type GameId } from "./game-catalog";
import { interpolate, useI18n } from "@/lib/i18n";
import { getProfileLearningStats } from "@/lib/language-progress";
import "./games-room.css";
import "./language-room.css";

const BEST_SCORE_KEY = "otaka:games:best";

type FilterKind = "all" | "lang" | "anime";

function JapaneseArenaPlayer({ onClose }: { onClose: () => void }) {
  return (
    <LanguageQuizModal
      roomId="jp"
      color="#dc2626"
      colorAlt="#b91c1c"
      inkColor="var(--otk-coral-ink, #ff8e8e)"
      onClose={onClose}
    />
  );
}

function EnglishArenaPlayer({ onClose }: { onClose: () => void }) {
  return (
    <LanguageQuizModal
      roomId="en"
      color="#0369a1"
      colorAlt="#1d4ed8"
      inkColor="var(--otk-sky-ink, #38bdf8)"
      onClose={onClose}
    />
  );
}

const GAME_PLAYERS: Record<GameId, ComponentType<{ onClose: () => void }>> = {
  g_jp: JapaneseArenaPlayer,
  g_en: EnglishArenaPlayer,
  g_listen: ListenPickGame,
  g_match: AudioMatchGame,
  g7: GuessCharacterGame,
  g10: WhoSaidItGame,
};

const GAME_ICONS: Record<GameId, typeof Drama> = {
  g_jp: Languages,
  g_en: Languages,
  g_listen: Ear,
  g_match: Grid2x2,
  g7: Drama,
  g10: MessageSquareQuote,
};

export default function GamesRoomContent({ tab: _tab }: { tab: number; color: string }) {
  const { locale, dict } = useI18n();
  const hub = dict.rooms.gamesHub;
  const gamesCatalog = dict.rooms.gamesCatalog;

  const [openGame, setOpenGame] = useState<GameId | null>(null);
  const [filter, setFilter] = useState<FilterKind>("all");
  const [bestScore, setBestScore] = useState(0);
  const [learningXp, setLearningXp] = useState(0);

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(BEST_SCORE_KEY) || "0");
      setBestScore(Number.isFinite(saved) ? saved : 0);
      setLearningXp(getProfileLearningStats().learningXp);
    } catch {
      setBestScore(0);
      setLearningXp(0);
    }
  }, [openGame]);

  const filteredGames = useMemo(() => {
    if (filter === "lang") return GAMES.filter((g) => g.categoryKeys.includes("languages"));
    if (filter === "anime") return GAMES.filter((g) => !g.categoryKeys.includes("languages"));
    return GAMES;
  }, [filter]);

  const GamePlayer = openGame ? GAME_PLAYERS[openGame] : null;

  return (
    <div className="gr-root">
      <div className="gr-summary-bar">
        <div className="gr-summary-info">
          <Sparkles size={16} className="gr-summary-spark" aria-hidden="true" />
          <span>{interpolate(hub.summaryGames, { count: GAMES.length })}</span>
        </div>
        <div className="gr-summary-metrics tabular-nums">
          <div className="gr-summary-score">
            <Trophy size={16} className="gr-summary-trophy" aria-hidden="true" />
            <span>{hub.bestScoreLabel}</span>
            <strong>{bestScore}</strong>
          </div>
          {learningXp > 0 && (
            <div className="gr-summary-score gr-summary-xp">
              <span>{hub.learnXpLabel}</span>
              <strong>{learningXp} XP</strong>
            </div>
          )}
        </div>
      </div>

      <div className="gr-filters otk-scroll-rail" role="tablist" aria-label={hub.filtersAria}>
        {(
          [
            ["all", interpolate(hub.filterAll, { count: GAMES.length })],
            ["lang", hub.filterLang],
            ["anime", hub.filterAnime],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            className={`gr-filter-btn ${filter === key ? "active" : ""}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="gr-hub">
        {filteredGames.map((g) => {
          const Icon = GAME_ICONS[g.id];
          const fallbackMeta = localizeGameMeta(g, locale);
          const locGame = gamesCatalog[g.id];
          return (
            <button
              key={g.id}
              type="button"
              className={`gr-card ${g.cls} playable`}
              onClick={() => setOpenGame(g.id)}
            >
              <div className="gr-card-top">
                <span className="gr-icon" aria-hidden="true">
                  <Icon size={26} />
                </span>
                <div className="gr-meta">
                  <span>
                    {(locGame?.tags ?? fallbackMeta.tags.map((t) => t.label)).join(" · ")}
                  </span>
                </div>
              </div>

              <div className="gr-card-body">
                <h3>{locGame?.title ?? fallbackMeta.title}</h3>
                <p>{locGame?.desc ?? fallbackMeta.desc}</p>
              </div>

              <div className="gr-card-cta">
                <span>{hub.startChallenge}</span>
                <Play size={16} aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </div>

      {GamePlayer && <GamePlayer onClose={() => setOpenGame(null)} />}
    </div>
  );
}
