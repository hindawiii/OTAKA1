import { useCallback, useEffect, useRef, useState } from "react";
import type { RecState } from "./chat-conversation-types";

export type VoiceRecorderNotices = {
  micUnsupported: string;
  micDenied: string;
  micUnavailable: string;
};

type UseVoiceRecorderOptions = {
  notices: VoiceRecorderNotices;
  onFinalizeAudio: (url: string, duration: number, waveform: number[]) => void;
  onBeforeStart?: () => void;
};

export function useVoiceRecorder({
  notices,
  onFinalizeAudio,
  onBeforeStart,
}: UseVoiceRecorderOptions) {
  const [recState, setRecState] = useState<RecState>("idle");
  const [recSec, setRecSec] = useState(0);
  const [recLevels, setRecLevels] = useState<number[]>([]);
  const [recPreviewUrl, setRecPreviewUrl] = useState<string | null>(null);
  const [recPreviewDuration, setRecPreviewDuration] = useState(0);
  const [recPreviewWaveform, setRecPreviewWaveform] = useState<number[]>([]);
  const [recPreviewPlaying, setRecPreviewPlaying] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const recPreviewUrlRef = useRef<string | null>(null);
  const recPreviewAudioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recAudioCtxRef = useRef<AudioContext | null>(null);
  const recAnalyserRef = useRef<AnalyserNode | null>(null);
  const recRafRef = useRef<number | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const recSegmentStartRef = useRef<number>(0);
  const recAccumMsRef = useRef<number>(0);
  const recChunksRef = useRef<Blob[]>([]);
  const recLevelsRef = useRef<number[]>([]);
  const recActionAfterStopRef = useRef<"cancel" | "preview" | "send">("preview");

  // Keep latest callbacks accessible from MediaRecorder event listeners without rebinding streams.
  const onFinalizeAudioRef = useRef(onFinalizeAudio);
  onFinalizeAudioRef.current = onFinalizeAudio;

  const stopAudioStreamCleanup = useCallback(() => {
    if (recRafRef.current) cancelAnimationFrame(recRafRef.current);
    if (recTimerRef.current) clearInterval(recTimerRef.current);
    recRafRef.current = null;
    recTimerRef.current = null;
    recStreamRef.current?.getTracks().forEach((t) => t.stop());
    recStreamRef.current = null;
    recAudioCtxRef.current?.close().catch(() => {
      /* ignore close errors */
    });
    recAudioCtxRef.current = null;
    recAnalyserRef.current = null;
  }, []);

  const resetPreviewState = useCallback(() => {
    if (recPreviewAudioRef.current) {
      recPreviewAudioRef.current.pause();
      recPreviewAudioRef.current = null;
    }
    recPreviewUrlRef.current = null;
    setRecPreviewPlaying(false);
    setRecPreviewUrl(null);
    setRecPreviewDuration(0);
    setRecPreviewWaveform([]);
    setRecSec(0);
    setRecLevels([]);
    setRecState("idle");
  }, []);

  useEffect(() => {
    return () => {
      stopAudioStreamCleanup();
      if (recPreviewAudioRef.current) {
        recPreviewAudioRef.current.pause();
        recPreviewAudioRef.current = null;
      }
      if (recPreviewUrlRef.current) {
        URL.revokeObjectURL(recPreviewUrlRef.current);
        recPreviewUrlRef.current = null;
      }
    };
  }, [stopAudioStreamCleanup]);

  const startWaveformLoop = useCallback((stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      recAudioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      recAnalyserRef.current = analyser;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (recorderRef.current?.state === "recording") {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sum += v * v;
          }
          const level = Math.min(1, Math.sqrt(sum / data.length) * 2.5);
          recLevelsRef.current.push(level);
          if (recLevelsRef.current.length > 60) recLevelsRef.current.shift();
          setRecLevels([...recLevelsRef.current]);
        }
        recRafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      /* ignore audio context failure */
    }
  }, []);

  const finishToPreview = useCallback(() => {
    const mr = recorderRef.current;
    if (!mr || mr.state === "inactive") return;
    recActionAfterStopRef.current = "preview";
    if (mr.state === "paused") {
      recSegmentStartRef.current = Date.now();
    }
    mr.stop();
  }, []);

  const startRecording = useCallback(async () => {
    if (recState !== "idle") return;
    setMicError(null);
    onBeforeStart?.();

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicError(notices.micUnsupported);
      return;
    }

    try {
      if (navigator.permissions?.query) {
        const perm = await navigator.permissions
          .query({ name: "microphone" as PermissionName })
          .catch(() => null);
        if (perm?.state === "denied") {
          setMicError(notices.micDenied);
          return;
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recStreamRef.current = stream;
      const mr = new MediaRecorder(stream);
      recorderRef.current = mr;
      recChunksRef.current = [];
      recLevelsRef.current = [];
      recAccumMsRef.current = 0;
      recActionAfterStopRef.current = "preview";

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) recChunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const action = recActionAfterStopRef.current;
        const totalMs =
          recAccumMsRef.current +
          (mr.state !== "paused" ? Math.max(0, Date.now() - recSegmentStartRef.current) : 0);
        const duration = Math.min(60, Math.max(1, Math.round(totalMs / 1000)));
        const levels = recLevelsRef.current.slice();
        stopAudioStreamCleanup();

        if (action === "cancel" || recChunksRef.current.length === 0) {
          resetPreviewState();
          return;
        }

        const blob = new Blob(recChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        if (action === "send") {
          onFinalizeAudioRef.current(url, duration, levels);
          resetPreviewState();
          return;
        }

        recPreviewUrlRef.current = url;
        setRecPreviewUrl(url);
        setRecPreviewDuration(duration);
        setRecPreviewWaveform(
          levels.length ? levels : Array.from({ length: 24 }, () => 0.35 + Math.random() * 0.55),
        );
        setRecState("preview");
      };

      mr.start();
      recSegmentStartRef.current = Date.now();
      setRecState("recording");
      setRecSec(0);

      startWaveformLoop(stream);

      recTimerRef.current = window.setInterval(() => {
        if (recorderRef.current?.state !== "recording") return;
        const elapsedMs = recAccumMsRef.current + (Date.now() - recSegmentStartRef.current);
        const sec = Math.floor(elapsedMs / 1000);
        setRecSec(sec);
        if (sec >= 60) {
          finishToPreview();
        }
      }, 200);
    } catch {
      setMicError(notices.micUnavailable);
    }
  }, [
    finishToPreview,
    notices.micDenied,
    notices.micUnavailable,
    notices.micUnsupported,
    onBeforeStart,
    recState,
    resetPreviewState,
    startWaveformLoop,
    stopAudioStreamCleanup,
  ]);

  const pauseOrResumeRecording = useCallback(() => {
    const mr = recorderRef.current;
    if (!mr) return;
    if (mr.state === "recording") {
      recAccumMsRef.current += Date.now() - recSegmentStartRef.current;
      mr.pause();
      setRecState("paused");
    } else if (mr.state === "paused") {
      recSegmentStartRef.current = Date.now();
      mr.resume();
      setRecState("recording");
    }
  }, []);

  const sendDirectFromRecorder = useCallback(() => {
    const mr = recorderRef.current;
    if (!mr || mr.state === "inactive") return;
    recActionAfterStopRef.current = "send";
    if (mr.state === "paused") {
      recSegmentStartRef.current = Date.now();
    }
    mr.stop();
  }, []);

  const cancelRecording = useCallback(() => {
    if (recState === "preview") {
      if (recPreviewUrl) URL.revokeObjectURL(recPreviewUrl);
      resetPreviewState();
      return;
    }
    const mr = recorderRef.current;
    if (!mr || mr.state === "inactive") {
      stopAudioStreamCleanup();
      resetPreviewState();
      return;
    }
    recActionAfterStopRef.current = "cancel";
    mr.stop();
  }, [recPreviewUrl, recState, resetPreviewState, stopAudioStreamCleanup]);

  const toggleRecPreviewPlayback = useCallback(() => {
    if (!recPreviewUrl) return;
    if (!recPreviewAudioRef.current) {
      recPreviewAudioRef.current = new Audio(recPreviewUrl);
      recPreviewAudioRef.current.onended = () => setRecPreviewPlaying(false);
    }
    if (recPreviewPlaying) {
      recPreviewAudioRef.current.pause();
      setRecPreviewPlaying(false);
    } else {
      void recPreviewAudioRef.current.play();
      setRecPreviewPlaying(true);
    }
  }, [recPreviewPlaying, recPreviewUrl]);

  const sendPreviewedAudio = useCallback(() => {
    if (!recPreviewUrl) return;
    if (recPreviewAudioRef.current) {
      recPreviewAudioRef.current.pause();
      recPreviewAudioRef.current = null;
    }
    onFinalizeAudioRef.current(recPreviewUrl, recPreviewDuration, recPreviewWaveform);
    resetPreviewState();
  }, [recPreviewDuration, recPreviewUrl, recPreviewWaveform, resetPreviewState]);

  const clearMicError = useCallback(() => setMicError(null), []);

  return {
    recState,
    recSec,
    recLevels,
    recPreviewDuration,
    recPreviewWaveform,
    recPreviewPlaying,
    micError,
    clearMicError,
    startRecording,
    pauseOrResumeRecording,
    finishToPreview,
    sendDirectFromRecorder,
    cancelRecording,
    toggleRecPreviewPlayback,
    sendPreviewedAudio,
  };
}
