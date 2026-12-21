import { useEffect, useState } from "react";
import { BarChart3, Compass, Palette, Timer } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  emptyDrawingProgress,
  loadDrawingProgress,
  logDrawingSession,
  saveDrawingProgress,
  toggleDrawingLesson,
  type DrawingProgressState,
  type DrawingSessionMode,
} from "@/lib/drawing-progress";
import { DRAWING_LESSONS, getDrawingLessonById, type DrawingLesson } from "./drawing-curriculum";
import DrawingLessonView from "./DrawingLessonView";
import DrawingPathHub from "./DrawingPathHub";
import DrawingProgressView from "./DrawingProgressView";
import DrawingTimerDrill from "./DrawingTimerDrill";
import "./drawing-room.css";

type DrawingTab = "path" | "timer" | "progress";

export default function DrawingLearningRoom() {
  const { locale, dict } = useI18n();
  const dp = dict.rooms.drawingPath;
  const [progress, setProgress] = useState<DrawingProgressState>(emptyDrawingProgress);
  const [activeTab, setActiveTab] = useState<DrawingTab>("path");
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [timerPresetSec, setTimerPresetSec] = useState<number | undefined>(undefined);
  const [timerCustomPrompt, setTimerCustomPrompt] = useState<{
    title: string;
    cue?: string;
  } | null>(null);

  useEffect(() => {
    setProgress(loadDrawingProgress());
  }, []);

  const handleToggleLesson = (lessonId: string) => {
    setProgress((prev) => {
      const next = toggleDrawingLesson(prev, lessonId);
      saveDrawingProgress(next);
      return next;
    });
  };

  const handleLogSession = (durationSec: number, mode: DrawingSessionMode, promptId?: string) => {
    setProgress((prev) => {
      const next = logDrawingSession(prev, durationSec, mode, { promptId });
      saveDrawingProgress(next);
      return next;
    });
  };

  const handleSelectLesson = (lesson: DrawingLesson) => {
    setSelectedLessonId(lesson.id);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStartLessonDrill = (lesson: DrawingLesson) => {
    setTimerPresetSec(lesson.recommendedSec);
    setTimerCustomPrompt({
      title: locale === "ar" ? lesson.drillPromptAr : lesson.drillPromptEn,
      cue: locale === "ar" ? lesson.goalAr : lesson.goalEn,
    });
    setSelectedLessonId(null);
    setActiveTab("timer");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const selectedLesson = selectedLessonId ? getDrawingLessonById(selectedLessonId) : undefined;
  const doneCount = progress.completedLessonIds.filter((id) =>
    DRAWING_LESSONS.some((l) => l.id === id),
  ).length;

  return (
    <div className="drw-shell">
      {!selectedLesson ? (
        <>
          <header className="drw-topbar">
            <div className="drw-topbar-lead">
              <span className="drw-studio-badge" aria-hidden="true">
                <Palette size={20} />
              </span>
              <div className="drw-title-group">
                <h1 className="drw-page-title">{dp.studioTitle}</h1>
                <span className="drw-page-sub">{dp.studioSub}</span>
              </div>
            </div>
            <span className="drw-count-pill tabular-nums">
              <span className="drw-count-dot" aria-hidden="true" />
              <span>
                {doneCount} / {DRAWING_LESSONS.length}
              </span>
            </span>
          </header>

          <div className="drw-room-tabs is-three" role="tablist" aria-label={dp.studioTitle}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "path"}
              className={`drw-room-tab${activeTab === "path" ? " active" : ""}`}
              onClick={() => setActiveTab("path")}
            >
              <Compass size={16} aria-hidden="true" />
              <span>{dp.tabPath}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "timer"}
              className={`drw-room-tab${activeTab === "timer" ? " active" : ""}`}
              onClick={() => setActiveTab("timer")}
            >
              <Timer size={16} aria-hidden="true" />
              <span>{dp.tabTimer}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "progress"}
              className={`drw-room-tab${activeTab === "progress" ? " active" : ""}`}
              onClick={() => setActiveTab("progress")}
            >
              <BarChart3 size={16} aria-hidden="true" />
              <span>{dp.tabProgress}</span>
            </button>
          </div>

          {activeTab === "path" ? (
            <DrawingPathHub
              progress={progress}
              onSelectLesson={handleSelectLesson}
              onToggleLesson={handleToggleLesson}
            />
          ) : activeTab === "timer" ? (
            <DrawingTimerDrill
              progress={progress}
              initialPresetSec={timerPresetSec}
              initialCustomPrompt={timerCustomPrompt}
              onLogSession={handleLogSession}
            />
          ) : (
            <DrawingProgressView progress={progress} onOpenTimer={() => setActiveTab("timer")} />
          )}
        </>
      ) : (
        <DrawingLessonView
          lesson={selectedLesson}
          isDone={progress.completedLessonIds.includes(selectedLesson.id)}
          onBack={() => setSelectedLessonId(null)}
          onToggleDone={handleToggleLesson}
          onNavigate={handleSelectLesson}
          onStartDrill={handleStartLessonDrill}
        />
      )}
    </div>
  );
}
