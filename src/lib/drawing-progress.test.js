import { describe, expect, test } from "bun:test";
import {
  DRAWING_CLASS_SEQUENCE,
  DRAWING_LESSONS,
  DRAWING_PHASES,
  DRAWING_SUBJECT_PROMPTS,
  DRAWING_TIMER_PRESETS,
  getClassModeTotalSeconds,
  getLessonsByPhase,
} from "../components/rooms/drawing-curriculum";
import {
  computeDrawingPhaseStats,
  computeDrawingStreak,
  computeOverallDrawingProgress,
  emptyDrawingProgress,
  getLastDaysActivity,
  logDrawingSession,
  toLocalDateKey,
  toggleDrawingLesson,
} from "./drawing-progress";

describe("drawing curriculum integrity", () => {
  test("defines 4 ordered phases with 4 bilingual lessons each and unique IDs", () => {
    expect(DRAWING_PHASES.length).toBe(4);
    expect(DRAWING_LESSONS.length).toBe(16);

    const ids = DRAWING_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(16);

    for (const phase of DRAWING_PHASES) {
      const phaseLessons = getLessonsByPhase(phase.id);
      expect(phaseLessons.length).toBe(4);
      for (const lesson of phaseLessons) {
        expect(lesson.titleAr.trim().length).toBeGreaterThan(0);
        expect(lesson.titleEn.trim().length).toBeGreaterThan(0);
        expect(lesson.stepsAr.length).toBeGreaterThanOrEqual(3);
        expect(lesson.stepsEn.length).toBe(lesson.stepsAr.length);
        expect(lesson.recommendedSec).toBeGreaterThan(0);
      }
    }
  });

  test("timer presets, prompts, and class mode sequence are valid", () => {
    expect(DRAWING_TIMER_PRESETS.map((p) => p.seconds)).toEqual([30, 60, 120, 300]);
    expect(DRAWING_CLASS_SEQUENCE.length).toBe(4);
    expect(getClassModeTotalSeconds()).toBe(5 * 30 + 3 * 60 + 2 * 120 + 300);
    expect(DRAWING_SUBJECT_PROMPTS.length).toBeGreaterThanOrEqual(10);
  });
});

describe("drawing progress helpers", () => {
  const dayMs = 86_400_000;
  const baseNow = new Date(2026, 11, 20, 12, 0, 0).getTime();

  test("toggles completed lessons uniquely without duplicates", () => {
    let state = emptyDrawingProgress();
    state = toggleDrawingLesson(state, "dr-lines-shoulder", baseNow);
    state = toggleDrawingLesson(state, "dr-ghosting-ellipses", baseNow);
    expect(state.completedLessonIds).toEqual(["dr-lines-shoulder", "dr-ghosting-ellipses"]);

    state = toggleDrawingLesson(state, "dr-lines-shoulder", baseNow);
    expect(state.completedLessonIds).toEqual(["dr-ghosting-ellipses"]);
  });

  test("logs real sessions, aggregates daily seconds, and ignores invalid durations", () => {
    let state = emptyDrawingProgress();
    state = logDrawingSession(state, 0, "single", { nowTs: baseNow });
    state = logDrawingSession(state, -45, "single", { nowTs: baseNow });
    expect(state.sessions.length).toBe(0);

    state = logDrawingSession(state, 120, "single", { promptId: "p-leap", nowTs: baseNow });
    state = logDrawingSession(state, 300, "class", { nowTs: baseNow });

    const todayKey = toLocalDateKey(baseNow);
    expect(state.sessions.length).toBe(2);
    expect(state.dailySeconds[todayKey]).toBe(420);
  });

  test("computes current and best streaks accurately across gaps", () => {
    let state = emptyDrawingProgress();
    expect(computeDrawingStreak(state, baseNow)).toEqual({ current: 0, best: 0 });

    // Old 3-day streak ending 5 days ago
    state = logDrawingSession(state, 60, "single", { nowTs: baseNow - 7 * dayMs });
    state = logDrawingSession(state, 60, "single", { nowTs: baseNow - 6 * dayMs });
    state = logDrawingSession(state, 60, "single", { nowTs: baseNow - 5 * dayMs });
    expect(computeDrawingStreak(state, baseNow)).toEqual({ current: 0, best: 3 });

    // New 2-day streak including yesterday and today
    state = logDrawingSession(state, 90, "single", { nowTs: baseNow - 1 * dayMs });
    state = logDrawingSession(state, 180, "single", { nowTs: baseNow });
    state = logDrawingSession(state, 30, "single", { nowTs: baseNow }); // same day duplicate
    expect(computeDrawingStreak(state, baseNow)).toEqual({ current: 2, best: 3 });
  });

  test("computes phase stars, overall summary, and 7-day activity heatmap", () => {
    let state = emptyDrawingProgress();
    const phase1Ids = getLessonsByPhase("lines-forms").map((l) => l.id);

    expect(computeDrawingPhaseStats(state, phase1Ids).stars).toBe(0);

    state = toggleDrawingLesson(state, phase1Ids[0], baseNow);
    expect(computeDrawingPhaseStats(state, phase1Ids)).toEqual({
      done: 1,
      total: 4,
      pct: 25,
      stars: 1,
    });

    state = toggleDrawingLesson(state, phase1Ids[1], baseNow);
    expect(computeDrawingPhaseStats(state, phase1Ids).stars).toBe(2);

    state = toggleDrawingLesson(state, phase1Ids[2], baseNow);
    state = toggleDrawingLesson(state, phase1Ids[3], baseNow);
    expect(computeDrawingPhaseStats(state, phase1Ids).stars).toBe(3);

    state = logDrawingSession(state, 200, "single", { nowTs: baseNow - 2 * dayMs });
    state = logDrawingSession(state, 650, "class", { nowTs: baseNow });

    const overall = computeOverallDrawingProgress(
      state,
      DRAWING_LESSONS.map((l) => l.id),
      baseNow,
    );
    expect(overall.done).toBe(4);
    expect(overall.total).toBe(16);
    expect(overall.pct).toBe(25);
    expect(overall.totalMinutes).toBe(14);
    expect(overall.sessionsCount).toBe(2);
    expect(overall.currentStreak).toBe(1);

    const activity = getLastDaysActivity(state, 7, baseNow);
    expect(activity.length).toBe(7);
    expect(activity[6]?.level).toBe(3);
    expect(activity[4]?.level).toBe(2);
    expect(activity[5]?.level).toBe(0);
  });
});
