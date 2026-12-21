import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Mic, Pause, Play, Square, Volume2, X } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { JP_PITCH_MINIMAL_PAIRS, computePitchAnalysis } from "@/lib/jp-pitch";
import { JP_SHADOWING_SCENES, type ShadowingLine } from "@/lib/jp-shadowing";
import { speak } from "@/lib/speak";
import JpPitchContour from "../JpPitchContour";

export interface JpShadowingDrillProps {
  practicedIds: ReadonlySet<string>;
  onClose: () => void;
  onPracticeIds: (ids: string[]) => void;
}

const SPEED_OPTIONS = [0.6, 0.85, 1.05] as const;

export default function JpShadowingDrill({
  practicedIds,
  onClose,
  onPracticeIds,
}: JpShadowingDrillProps) {
  const { locale, dict } = useI18n();
  const lr = dict.rooms.languageRoom;
  const s = lr.jpShadowing;
  const p = lr.jpPitch;
  const d = lr.jpDrills;

  const [sceneIdx, setSceneIdx] = useState(0);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [rate, setRate] = useState<(typeof SPEED_OPTIONS)[number]>(0.85);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [shadowPhase, setShadowPhase] = useState<"listen" | "repeat" | null>(null);

  const [recordingLineId, setRecordingLineId] = useState<string | null>(null);
  const [recordedAudioByLine, setRecordedAudioByLine] = useState<Record<string, string>>({});
  const [micError, setMicError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recordedUrlsRef = useRef<Record<string, string>>({});
  const autoTimersRef = useRef<number[]>([]);

  const scene = JP_SHADOWING_SCENES[sceneIdx] ?? JP_SHADOWING_SCENES[0];
  const activeLine = scene.lines[activeLineIdx] ?? scene.lines[0];
  const focusAnalysis = useMemo(
    () => computePitchAnalysis(activeLine.focusPitch),
    [activeLine.focusPitch],
  );

  const clearAutoTimers = useCallback(() => {
    for (const id of autoTimersRef.current) {
      window.clearTimeout(id);
    }
    autoTimersRef.current = [];
  }, []);

  const stopRecordingStream = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // Ignore stop race
      }
    }
    recorderRef.current = null;
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setRecordingLineId(null);
  }, []);

  useEffect(() => {
    recordedUrlsRef.current = recordedAudioByLine;
  }, [recordedAudioByLine]);

  useEffect(() => {
    return () => {
      clearAutoTimers();
      stopRecordingStream();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      for (const url of Object.values(recordedUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
  }, [clearAutoTimers, stopRecordingStream]);

  // Sequential scene shadowing loop: speaks line -> gives user a 2.6s shadow window -> advances
  useEffect(() => {
    clearAutoTimers();
    if (!autoPlaying) {
      setShadowPhase(null);
      return;
    }

    let cancelled = false;
    const playStep = (idx: number) => {
      if (cancelled || idx >= scene.lines.length) {
        if (!cancelled) {
          setAutoPlaying(false);
          setShadowPhase(null);
        }
        return;
      }

      const line = scene.lines[idx];
      setActiveLineIdx(idx);
      setShadowPhase("listen");
      speak(line.jp, "ja-JP", { rate });

      const approxSpeakMs = Math.max(1700, Math.round((line.jp.length * 145) / rate));
      const tRepeat = window.setTimeout(() => {
        if (cancelled) return;
        setShadowPhase("repeat");
        onPracticeIds([line.id]);
      }, approxSpeakMs);

      const tNext = window.setTimeout(() => {
        if (cancelled) return;
        playStep(idx + 1);
      }, approxSpeakMs + 2500);

      autoTimersRef.current.push(tRepeat, tNext);
    };

    playStep(activeLineIdx);

    return () => {
      cancelled = true;
      clearAutoTimers();
    };
  }, [autoPlaying, scene, rate, clearAutoTimers]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectScene = (nextIdx: number) => {
    setAutoPlaying(false);
    setSceneIdx(nextIdx);
    setActiveLineIdx(0);
    setMicError(null);
  };

  const handleSpeakLine = (line: ShadowingLine, lineIdx: number) => {
    setAutoPlaying(false);
    setActiveLineIdx(lineIdx);
    speak(line.jp, "ja-JP", { rate });
    onPracticeIds([line.id]);
  };

  const handleToggleRecord = async (line: ShadowingLine) => {
    setMicError(null);

    if (recordingLineId === line.id) {
      stopRecordingStream();
      return;
    }

    stopRecordingStream();
    setAutoPlaying(false);

    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError(s.micUnsupportedMsg);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      setRecordingLineId(line.id);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordedAudioByLine((prev) => {
          if (prev[line.id]) URL.revokeObjectURL(prev[line.id]);
          return { ...prev, [line.id]: url };
        });
        onPracticeIds([line.id]);
        if (streamRef.current) {
          for (const track of streamRef.current.getTracks()) {
            track.stop();
          }
          streamRef.current = null;
        }
        setRecordingLineId(null);
      };

      recorder.start();
    } catch {
      stopRecordingStream();
      setMicError(s.micDeniedMsg);
    }
  };

  const handlePlayRecording = (lineId: string) => {
    const url = recordedAudioByLine[lineId];
    if (!url) return;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    void audio.play().catch(() => {
      // Ignore autoplay errors
    });
  };

  const sceneDoneCount = scene.lines.filter((l) => practicedIds.has(l.id)).length;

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

          <h1 className="jpd-title">{s.title}</h1>

          <span className="jpd-score-pill tabular-nums" dir="ltr">
            {sceneDoneCount}/{scene.lines.length}
          </span>
        </div>

        {/* Scene Switcher */}
        <div className="jpsh-scenes" role="tablist" aria-label={s.sceneTabsAria}>
          {JP_SHADOWING_SCENES.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={sceneIdx === idx}
              className={`jpsh-scene-tab ${sceneIdx === idx ? "active" : ""}`}
              onClick={() => handleSelectScene(idx)}
            >
              {locale === "en" ? sc.titleEn : sc.titleAr}
            </button>
          ))}
        </div>
      </header>

      {/* Speed & Auto-Shadow Controls */}
      <section className="jpsh-controls-card">
        <div className="jpsh-scene-meta">
          <span className="jpsh-scene-jp" dir="ltr" lang="ja">
            {scene.jpTitle}
          </span>
          <p className="jpsh-scene-desc">{locale === "en" ? scene.contextEn : scene.contextAr}</p>
        </div>

        <div className="jpsh-bar">
          <div className="jpsh-speeds" role="group" aria-label={s.speedAria}>
            {SPEED_OPTIONS.map((sp) => (
              <button
                key={sp}
                type="button"
                aria-pressed={rate === sp}
                className={`jpsh-speed-btn tabular-nums ${rate === sp ? "active" : ""}`}
                onClick={() => setRate(sp)}
                dir="ltr"
              >
                {sp}x
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`jpsh-auto-btn ${autoPlaying ? "is-playing" : ""}`}
            onClick={() => {
              if (autoPlaying) {
                setAutoPlaying(false);
                if (typeof window !== "undefined" && "speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                }
              } else {
                setAutoPlaying(true);
              }
            }}
          >
            {autoPlaying ? (
              <>
                <Pause size={15} aria-hidden="true" />
                <span>{s.stopAutoBtn}</span>
              </>
            ) : (
              <>
                <Play size={15} aria-hidden="true" />
                <span>{s.playSceneBtn}</span>
              </>
            )}
          </button>
        </div>

        {shadowPhase && (
          <div className={`jpsh-cue ${shadowPhase === "repeat" ? "is-repeat" : ""}`} role="status">
            <span>{shadowPhase === "listen" ? s.cueListen : s.cueRepeat}</span>
          </div>
        )}
      </section>

      {micError && (
        <div className="jpd-feedback wrong" role="status">
          <span>{micError}</span>
        </div>
      )}

      {/* Dialogue Lines */}
      <ul className="jpsh-lines">
        {scene.lines.map((line, idx) => {
          const isActive = idx === activeLineIdx;
          const isDone = practicedIds.has(line.id);
          const isRecording = recordingLineId === line.id;
          const hasRecording = Boolean(recordedAudioByLine[line.id]);
          const speakerName = locale === "en" ? line.speakerNameEn : line.speakerNameAr;

          return (
            <li
              key={line.id}
              className={`jpsh-line-card ${isActive ? "is-active" : ""} ${
                line.speaker === "B" ? "is-reply" : ""
              }`}
            >
              <div className="jpsh-line-head">
                <span className="jpsh-speaker">
                  {speakerName} · {line.speaker}
                </span>
                {isDone && (
                  <span className="jpsh-done-mark" aria-label={s.practicedBadge}>
                    <Check size={13} aria-hidden="true" />
                  </span>
                )}
              </div>

              <button
                type="button"
                className="jpsh-line-body"
                onClick={() => handleSpeakLine(line, idx)}
              >
                <span className="jpsh-line-jp" dir="ltr" lang="ja">
                  {line.jp}
                </span>
                <span className="jpsh-line-romaji" dir="ltr">
                  {line.romaji}
                </span>
                <span className="jpsh-line-meaning">{locale === "en" ? line.en : line.ar}</span>
              </button>

              <div className="jpsh-line-actions">
                <button
                  type="button"
                  className="jpd-audio-chip"
                  onClick={() => handleSpeakLine(line, idx)}
                >
                  <Volume2 size={14} aria-hidden="true" />
                  <span>{d.listenButton}</span>
                </button>

                <button
                  type="button"
                  className={`jpd-audio-chip ${isRecording ? "is-recording" : ""}`}
                  aria-pressed={isRecording}
                  onClick={() => void handleToggleRecord(line)}
                >
                  {isRecording ? (
                    <Square size={13} aria-hidden="true" />
                  ) : (
                    <Mic size={14} aria-hidden="true" />
                  )}
                  <span>{isRecording ? s.stopRecordBtn : s.recordBtn}</span>
                </button>

                {hasRecording && (
                  <button
                    type="button"
                    className="jpd-audio-chip is-active"
                    onClick={() => handlePlayRecording(line.id)}
                  >
                    <Play size={13} aria-hidden="true" />
                    <span>{s.playMineBtn}</span>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {/* Active Turn Pitch Accent Spotlight */}
      <section className="jpsh-pitch-card" aria-label={p.spotlightTitle}>
        <div className="jpsh-pitch-head">
          <span className="jpsh-pitch-kicker">{p.spotlightTitle}</span>
          <span className="jpsh-pitch-word" dir="ltr" lang="ja">
            {activeLine.focusWord}
          </span>
        </div>
        <JpPitchContour analysis={focusAnalysis} />
        <p className="jpsh-pitch-note">
          {interpolate(p.dropRuleNote, { drop: activeLine.focusPitch.dropAfterMora })}
        </p>
      </section>

      {/* Homophone Minimal Pairs Reference */}
      <section className="jpsh-pairs-card" aria-label={p.minimalPairsTitle}>
        <div className="jpsh-pairs-head">
          <h2 className="jpsh-pairs-title">{p.minimalPairsTitle}</h2>
          <p className="jpsh-pairs-sub">{p.minimalPairsSub}</p>
        </div>

        <div className="jpsh-pairs-list">
          {JP_PITCH_MINIMAL_PAIRS.map((pair) => {
            const analysisA = computePitchAnalysis({
              reading: pair.kana,
              dropAfterMora: pair.a.dropAfterMora,
            });
            const analysisB = computePitchAnalysis({
              reading: pair.kana,
              dropAfterMora: pair.b.dropAfterMora,
            });

            return (
              <div key={pair.id} className="jpsh-pair-row">
                <div className="jpsh-pair-kana" dir="ltr" lang="ja">
                  {pair.kana}
                </div>
                <div className="jpsh-pair-cols">
                  <button
                    type="button"
                    className="jpsh-pair-side"
                    onClick={() => speak(pair.kana, "ja-JP", { rate: 0.78 })}
                  >
                    <span className="jpsh-pair-kanji" dir="ltr" lang="ja">
                      {pair.a.kanji}
                    </span>
                    <span className="jpsh-pair-meaning">
                      {locale === "en" ? pair.a.en : pair.a.ar}
                    </span>
                    <JpPitchContour analysis={analysisA} compact showPatternLabel />
                  </button>

                  <button
                    type="button"
                    className="jpsh-pair-side"
                    onClick={() => speak(pair.kana, "ja-JP", { rate: 0.78 })}
                  >
                    <span className="jpsh-pair-kanji" dir="ltr" lang="ja">
                      {pair.b.kanji}
                    </span>
                    <span className="jpsh-pair-meaning">
                      {locale === "en" ? pair.b.en : pair.b.ar}
                    </span>
                    <JpPitchContour analysis={analysisB} compact showPatternLabel />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
