import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  FileText,
  Languages,
  Lightbulb,
  Loader2,
  MessageSquare,
  Play,
  Plus,
  RotateCcw,
  Send,
  Trophy,
  Volume2,
} from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import type { RoomId } from "./room-catalog";
import { interpolate, useI18n } from "@/lib/i18n";
import { speak } from "@/lib/speak";
import type { SpeakLang } from "@/lib/speak";
import LanguageQuizModal from "./LanguageQuizModal";
import {
  askLanguageCoach,
  generateLanguageContent,
  type CoachReply,
  type GenItem,
} from "@/lib/language.functions";
import { getLocalizedRoomCurriculum, getRoomCurriculumTotals } from "./language-curriculum";
import {
  clearRoomProgress,
  computeMasterySummary,
  loadRoomProgress,
  loadRoomQuizScores,
  markItemPracticed,
  saveRoomProgress,
  type LearnRoomId,
  type QuizScores,
  type RoomProgressState,
} from "@/lib/language-progress";

type AiKind = "word" | "sentence" | "grammar" | "example";

const AI_KIND_IDS: AiKind[] = ["word", "sentence", "grammar", "example"];

export function AiGenerator({ roomId, lang }: { roomId: LearnRoomId; lang: SpeakLang }) {
  const { locale, dict } = useI18n();
  const lr = dict.rooms.languageRoom;
  const gen = useServerFn(generateLanguageContent);
  const [kind, setKind] = useState<AiKind>("grammar");
  const [items, setItems] = useState<GenItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await gen({ data: { lang: roomId, kind, level, count: 6, locale } });
      if (res.error) setError(res.error);
      setItems((prev) => [...res.items, ...prev].slice(0, 60));
    } catch {
      setError(lr.genError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lr-ai">
      <div className="lr-ai-head">
        <div className="lr-ai-title">
          <Languages size={16} aria-hidden="true" /> {lr.aiStudioTitle}
        </div>
        <div className="lr-ai-levels">
          {(["beginner", "intermediate", "advanced"] as const).map((l) => (
            <button
              key={l}
              type="button"
              className={`lr-ai-level ${level === l ? "active" : ""}`}
              onClick={() => setLevel(l)}
            >
              {lr.aiLevels[l]}
            </button>
          ))}
        </div>
      </div>

      <div className="lr-ai-kinds" role="tablist" aria-label={lr.aiKindsAria}>
        {AI_KIND_IDS.map((kId) => (
          <button
            key={kId}
            type="button"
            role="tab"
            aria-selected={kind === kId}
            className={`lr-ai-kind ${kind === kId ? "active" : ""}`}
            onClick={() => setKind(kId)}
          >
            {lr.aiKinds[kId]}
          </button>
        ))}
      </div>

      <button type="button" className="lr-ai-generate" onClick={load} disabled={loading}>
        {loading ? (
          <>
            <Loader2 size={16} className="lr-spin" aria-hidden="true" /> {lr.generating}
          </>
        ) : (
          <>
            <Plus size={16} aria-hidden="true" /> {lr.generateMore}
          </>
        )}
      </button>
      {error && <div className="lr-ai-error">{error}</div>}
      {items.length > 0 && (
        <div className="lr-ai-list">
          {items.map((it, i) => (
            <button
              key={i}
              type="button"
              className="lr-ai-item"
              onClick={() => speak(it.native, lang)}
            >
              <div className="lr-ai-row">
                <div className="lr-ai-native">{it.native}</div>
                <Volume2 size={14} className="lr-icon-ink" aria-hidden="true" />
              </div>
              {it.translit && <div className="lr-ai-translit">{it.translit}</div>}
              <div className="lr-ai-meaning">{it.meaning}</div>
              {it.example && (
                <div className="lr-ai-example">
                  <FileText size={13} className="lr-icon-shrink" aria-hidden="true" />
                  <span>{it.example}</span>
                </div>
              )}
              {it.note && (
                <div className="lr-ai-note">
                  <Lightbulb size={13} className="lr-icon-shrink" aria-hidden="true" />
                  <span>{it.note}</span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function LanguageCoach({ roomId, lang }: { roomId: LearnRoomId; lang: SpeakLang }) {
  const { locale, dict } = useI18n();
  const lr = dict.rooms.languageRoom;
  const askSrv = useServerFn(askLanguageCoach);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState<CoachReply | null>(null);

  const submit = async () => {
    const q = question.trim();
    if (!q || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await askSrv({ data: { lang: roomId, question: q, locale } });
      if (res.error) setError(res.error);
      setReply(res.reply || null);
    } catch {
      setError(lr.coachError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lr-coach">
      <div className="lr-ai-title lr-ai-title-spaced">
        <MessageSquare size={16} aria-hidden="true" />
        <span>{lr.coachTitle}</span>
      </div>
      <div className="lr-coach-row">
        <input
          className="lr-coach-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void submit();
          }}
          placeholder={lr.coachPlaceholder}
        />
        <button
          type="button"
          className="lr-coach-send"
          onClick={() => void submit()}
          disabled={loading || !question.trim()}
          aria-label={lr.coachSendAria}
        >
          {loading ? <Loader2 size={16} className="lr-spin" /> : <Send size={16} />}
        </button>
      </div>
      {error && <div className="lr-ai-error">{error}</div>}
      {reply && (
        <div className="lr-coach-reply">
          <p className="lr-coach-answer">{reply.answer}</p>
          {reply.example && (
            <button
              type="button"
              className="lr-grammar-example lr-clickable"
              onClick={() => speak(reply.example || "", lang)}
            >
              <span className="lr-grammar-native">{reply.example}</span>
              <Volume2 size={14} className="lr-icon-ink" aria-hidden="true" />
            </button>
          )}
          {reply.translit && (
            <div className="lr-ai-translit lr-ai-translit-spaced">{reply.translit}</div>
          )}
          {reply.tip && (
            <div className="lr-ai-note lr-ai-note-spaced">
              <Lightbulb size={13} className="lr-icon-shrink" aria-hidden="true" />
              <span>{reply.tip}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function LanguageRoomContent({
  roomId,
  tab,
  color,
  colorAlt,
  inkColor,
}: {
  roomId: RoomId;
  tab: number;
  color?: string;
  colorAlt?: string;
  inkColor?: string;
}) {
  const { locale, dict } = useI18n();
  const lr = dict.rooms.languageRoom;

  const [quizOpen, setQuizOpen] = useState(false);
  const [scriptIdx, setScriptIdx] = useState(0);
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [grammarIdx, setGrammarIdx] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const isLearnRoom = roomId === "jp" || roomId === "en" || roomId === "ar";
  const learnRoomId: LearnRoomId = isLearnRoom ? roomId : "jp";

  const [progress, setProgress] = useState<RoomProgressState>(() => loadRoomProgress(learnRoomId));
  const [quizScores, setQuizScores] = useState<QuizScores>(() => loadRoomQuizScores(learnRoomId));

  // Reload room progress and reset sub-tabs whenever switching rooms
  useEffect(() => {
    if (!isLearnRoom) return;
    setScriptIdx(0);
    setSentenceIdx(0);
    setGrammarIdx(0);
    setConfirmReset(false);
    setProgress(loadRoomProgress(learnRoomId));
    setQuizScores(loadRoomQuizScores(learnRoomId));
  }, [isLearnRoom, learnRoomId]);

  const curriculum = useMemo(
    () => getLocalizedRoomCurriculum(learnRoomId, locale),
    [learnRoomId, locale],
  );
  const totals = useMemo(() => getRoomCurriculumTotals(learnRoomId), [learnRoomId]);
  const practicedSet = useMemo(() => new Set(progress.practicedIds), [progress.practicedIds]);

  const mastery = useMemo(
    () => computeMasterySummary(learnRoomId, progress, totals, quizScores, locale),
    [learnRoomId, locale, progress, totals, quizScores],
  );

  if (!isLearnRoom) return null;

  const lang = curriculum.lang;

  const practiceAndSpeak = (itemId: string, textToSpeak: string) => {
    speak(textToSpeak, lang);
    setProgress((prev) => {
      const next = markItemPracticed(prev, itemId);
      if (next !== prev) saveRoomProgress(learnRoomId, next);
      return next;
    });
  };

  const handleCloseQuiz = () => {
    setQuizOpen(false);
    setQuizScores(loadRoomQuizScores(learnRoomId));
  };

  const handleResetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setProgress(clearRoomProgress(learnRoomId));
    setConfirmReset(false);
  };

  const quizBanner =
    roomId === "jp" || roomId === "en" ? (
      <button type="button" className="lr-quiz-banner" onClick={() => setQuizOpen(true)}>
        <Trophy size={18} className="lr-icon-ink" aria-hidden="true" />
        <span className="lr-quiz-banner-text">
          {roomId === "jp" ? lr.jpQuizBanner : lr.enQuizBanner}
        </span>
        <span className="lr-quiz-banner-badge">
          <Play size={14} aria-hidden="true" />
          <span>{lr.startPlaying}</span>
        </span>
      </button>
    ) : null;

  const quizModal =
    quizOpen && (roomId === "jp" || roomId === "en") ? (
      <LanguageQuizModal
        roomId={roomId}
        color={color}
        colorAlt={colorAlt}
        inkColor={inkColor}
        onClose={handleCloseQuiz}
      />
    ) : null;

  if (tab === 0) {
    const activeScript = curriculum.scriptGroups[scriptIdx] ?? curriculum.scriptGroups[0];
    const doneInGroup = activeScript.items.filter((it) => practicedSet.has(it.id)).length;

    return (
      <div className={`lr-section room-theme-${learnRoomId}`}>
        {quizBanner}

        <div className="lr-subtabs" role="tablist" aria-label={lr.scriptSubtabsAria}>
          {curriculum.scriptGroups.map((group, idx) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={scriptIdx === idx}
              className={`lr-subtab ${scriptIdx === idx ? "active" : ""}`}
              onClick={() => setScriptIdx(idx)}
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className="lr-curriculum-meta">
          <span>{curriculum.standardLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="lr-meta-count tabular-nums">
            {interpolate(lr.practicedRatio, {
              done: doneInGroup,
              total: activeScript.items.length,
            })}
          </span>
        </div>
        <p className="lr-subtitle">{activeScript.subtitle}</p>

        <div className="lr-chars-grid">
          {activeScript.items.map((c) => {
            const practiced = practicedSet.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                className={`lr-char-card lr-clickable ${practiced ? "practiced" : ""}`}
                onClick={() => practiceAndSpeak(c.id, c.speakText ?? c.ch)}
                title={lr.listenAndMarkTitle}
              >
                <div className="lr-char-glyph">{c.ch}</div>
                <div className="lr-char-romaji">{c.romaji}</div>
                {c.sub && <div className="lr-char-sub">{c.sub}</div>}
                {c.badge && <div className="lr-char-note">{c.badge}</div>}
                {practiced ? (
                  <CheckCircle2 size={12} className="lr-speak-icon" aria-hidden="true" />
                ) : (
                  <Volume2 size={12} className="lr-speak-icon" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {quizModal}
      </div>
    );
  }

  if (tab === 1) {
    const activeSent = curriculum.sentenceGroups[sentenceIdx] ?? curriculum.sentenceGroups[0];
    const doneInGroup = activeSent.items.filter((it) => practicedSet.has(it.id)).length;

    return (
      <div className={`lr-section room-theme-${learnRoomId}`}>
        {quizBanner}

        <div className="lr-subtabs" role="tablist" aria-label={lr.sentenceSubtabsAria}>
          {curriculum.sentenceGroups.map((group, idx) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={sentenceIdx === idx}
              className={`lr-subtab ${sentenceIdx === idx ? "active" : ""}`}
              onClick={() => setSentenceIdx(idx)}
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className="lr-curriculum-meta">
          <span>{activeSent.label}</span>
          <span aria-hidden="true">·</span>
          <span className="lr-meta-count tabular-nums">
            {interpolate(lr.practicedRatio, { done: doneInGroup, total: activeSent.items.length })}
          </span>
        </div>
        <p className="lr-subtitle">{activeSent.subtitle}</p>

        <div className="lr-sent-list">
          {activeSent.items.map((s) => {
            const practiced = practicedSet.has(s.id);
            return (
              <button
                key={s.id}
                type="button"
                className={`lr-sent-card lr-clickable ${practiced ? "practiced" : ""}`}
                onClick={() => practiceAndSpeak(s.id, s.native)}
              >
                <div className="lr-sent-row">
                  <div className="lr-sent-native">{s.native}</div>
                  <span className="lr-item-icons">
                    {practiced && <CheckCircle2 size={15} aria-hidden="true" />}
                    <Volume2 size={16} className="lr-icon-shrink" aria-hidden="true" />
                  </span>
                </div>
                {s.translit && <div className="lr-sent-trans">{s.translit}</div>}
                <div className="lr-sent-meaning">{s.meaning}</div>
              </button>
            );
          })}
        </div>

        {quizModal}
      </div>
    );
  }

  if (tab === 2) {
    const activeGrammar = curriculum.grammarGroups[grammarIdx] ?? curriculum.grammarGroups[0];
    const doneInGroup = activeGrammar.items.filter((it) => practicedSet.has(it.id)).length;

    return (
      <div className={`lr-section room-theme-${learnRoomId}`}>
        {quizBanner}

        <div className="lr-subtabs" role="tablist" aria-label={lr.grammarSubtabsAria}>
          {curriculum.grammarGroups.map((group, idx) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={grammarIdx === idx}
              className={`lr-subtab ${grammarIdx === idx ? "active" : ""}`}
              onClick={() => setGrammarIdx(idx)}
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className="lr-curriculum-meta">
          <BookOpen size={14} className="lr-icon-ink" aria-hidden="true" />
          <span>{activeGrammar.label}</span>
          <span aria-hidden="true">·</span>
          <span className="lr-meta-count tabular-nums">
            {interpolate(lr.practicedRatio, {
              done: doneInGroup,
              total: activeGrammar.items.length,
            })}
          </span>
        </div>
        <p className="lr-subtitle">{activeGrammar.subtitle}</p>

        <div className="lr-grammar-list">
          {activeGrammar.items.map((g) => {
            const practiced = practicedSet.has(g.id);
            return (
              <div key={g.id} className={`lr-grammar-card ${practiced ? "practiced" : ""}`}>
                <div className="lr-sent-row lr-sent-row-spaced">
                  <div className="lr-grammar-title lr-grammar-title-tight">{g.title}</div>
                  {practiced && (
                    <CheckCircle2 size={15} className="lr-icon-ink" aria-hidden="true" />
                  )}
                </div>
                <div className="lr-grammar-explain">{g.explain}</div>
                <button
                  type="button"
                  className="lr-grammar-example lr-clickable"
                  onClick={() => practiceAndSpeak(g.id, g.example)}
                >
                  <span className="lr-grammar-native">{g.example}</span>
                  <Volume2 size={14} className="lr-icon-ink" aria-hidden="true" />
                </button>
                {g.translit && <div className="lr-grammar-translit">{g.translit}</div>}
                <div className="lr-grammar-meaning">{g.meaning}</div>
              </div>
            );
          })}
        </div>

        <h3 className="lr-title lr-title-spaced">{lr.dialogueTitle}</h3>
        <div className="lr-dialogue">
          {curriculum.dialogues.map((d, i) => (
            <button
              key={i}
              type="button"
              className={`lr-bubble lr-bubble-${i % 2} lr-clickable`}
              onClick={() => speak(d.native, lang)}
            >
              <div className="lr-who">
                {d.who} <Volume2 size={12} aria-hidden="true" />
              </div>
              <div className="lr-bubble-native">{d.native}</div>
              <div className="lr-bubble-meaning">{d.meaning}</div>
            </button>
          ))}
        </div>

        <LanguageCoach roomId={learnRoomId} lang={lang} />
        <AiGenerator roomId={learnRoomId} lang={lang} />
        {quizModal}
      </div>
    );
  }

  return (
    <div className={`lr-section room-theme-${learnRoomId}`}>
      {quizBanner}

      <div className="lr-mastery-card">
        <div className="lr-mastery-top">
          <div>
            <div className="lr-mastery-kicker">{curriculum.standardLabel}</div>
            <h3 className="lr-mastery-level">{mastery.levelLabel}</h3>
            <div className="lr-mastery-sub tabular-nums">
              <span>{interpolate(lr.practicedItemsLabel, { count: mastery.practicedTotal })}</span>
              {roomId !== "ar" && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {interpolate(lr.bestQuizTotalLabel, { count: mastery.quizBestTotal })}
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="lr-mastery-score tabular-nums">{mastery.overallPercent}%</div>
        </div>

        <div className="lr-level-list">
          {mastery.axes.map((axis) => (
            <div key={axis.id} className="lr-level-row">
              <div className="lr-level-head">
                <span>{axis.label}</span>
                <span className="lr-level-metrics tabular-nums">
                  <span className="lr-level-detail">{axis.detail}</span>
                  <span aria-hidden="true">·</span>
                  <span className="lr-level-pct">{axis.percent}%</span>
                </span>
              </div>
              <progress
                className="lr-progress"
                max={100}
                value={axis.percent}
                aria-label={axis.label}
              />
            </div>
          ))}
        </div>

        <div className="lr-mastery-foot">
          <span className="lr-mastery-hint">{lr.masteryHint}</span>
          {mastery.practicedTotal > 0 && (
            <div className="lr-reset-wrap">
              {confirmReset ? (
                <>
                  <button
                    type="button"
                    className="lr-reset-btn confirm"
                    onClick={handleResetProgress}
                  >
                    {lr.confirmReset}
                  </button>
                  <button
                    type="button"
                    className="lr-reset-btn"
                    onClick={() => setConfirmReset(false)}
                  >
                    {lr.cancelReset}
                  </button>
                </>
              ) : (
                <button type="button" className="lr-reset-btn" onClick={handleResetProgress}>
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>{lr.resetBtn}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {quizModal}
    </div>
  );
}
