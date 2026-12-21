import { useCallback, useEffect, useRef, useState } from "react";
import type { RecState } from "./chat-conversation-types";

export type VoiceRecorderNotices = {
  micUnsupported: string;
  micDenied: string;
  micUnavailable: string;
};

type UseVoiceRecorderOptions = {
  notices: VoiceRecorderNotices;
  onFinalizeAudio: (url: string, duration: number, waveform: number[], mime?: string) => void;
  onBeforeStart?: () => void;
};

const MAX_RECORDING_SECONDS = 60;
const WAVEFORM_SAMPLE_COUNT = 28;

const AUDIO_MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4;codecs=mp4a.40.2",
  "audio/mp4",
  "audio/aac",
  "audio/ogg;codecs=opus",
];

export function pickSupportedAudioMime(): string | undefined {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return undefined;
  }
  for (const candidate of AUDIO_MIME_CANDIDATES) {
    try {
      if (MediaRecorder.isTypeSupported(candidate)) return candidate;
    } catch {
      /* ignore unsupported probe */
    }
  }
  return undefined;
}

export function normalizeWaveformBars(levels: number[], count = WAVEFORM_SAMPLE_COUNT): number[] {
  if (levels.length === 0) {
    return Array.from({ length: count }, (_, idx) => 0.28 + ((idx * 7) % 5) * 0.11);
  }
  if (levels.length <= count) {
    return levels.map((v) => Math.max(0.14, Math.min(1, v)));
  }
  const bucketSize = levels.length / count;
  const out: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const start = Math.floor(i * bucketSize);
    const end = Math.min(levels.length, Math.floor((i + 1) * bucketSize));
    let peak = 0;
    for (let j = start; j < end; j += 1) {
      if (levels[j] > peak) peak = levels[j];
    }
    out.push(Math.max(0.14, Math.min(1, peak)));
  }
  return out;
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === "string" ? reader.result : "";
      if (res) resolve(res);
      else reject(new Error("empty audio data url"));
    };
    reader.onerror = () => reject(new Error("audio read failed"));
    reader.readAsDataURL(blob);
  });
}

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
  const recPreviewBlobRef = useRef<Blob | null>(null);
  const recPreviewMimeRef = useRef<string | undefined>(undefined);
  const recPreviewAudioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recAudioCtxRef = useRef<AudioContext | null>(null);
  const recAnalyserRef = useRef<AnalyserNode | null>(null);
  const recRafRef = useRef<number | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const recSegmentStartRef = useRef<number>(0);
  const recAccumMsRef = useRef<number>(0);
  const recIsPausedRef = useRef<boolean>(false);
  const recChunksRef = useRef<Blob[]>([]);
  const recLevelsRef = useRef<number[]>([]);
  const recActionAfterStopRef = useRef<"cancel" | "preview" | "send">("preview");

  // Keep latest callback accessible from MediaRecorder event listeners without rebinding streams.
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

  const resetPreviewState = useCallback((revokeObjectUrl = false) => {
    if (recPreviewAudioRef.current) {
      recPreviewAudioRef.current.pause();
      recPreviewAudioRef.current = null;
    }
    if (revokeObjectUrl && recPreviewUrlRef.current?.startsWith("blob:")) {
      URL.revokeObjectURL(recPreviewUrlRef.current);
    }
    recPreviewUrlRef.current = null;
    recPreviewBlobRef.current = null;
    recPreviewMimeRef.current = undefined;
    recIsPausedRef.current = false;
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
      if (recPreviewUrlRef.current?.startsWith("blob:")) {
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
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {
          /* ignore resume restriction */
        });
      }
      recAudioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      recAnalyserRef.current = analyser;
      const data = new Uint8Array(analyser.frequencyBinCount);
      let frameCounter = 0;
      const tick = () => {
        if (recorderRef.current?.state === "recording") {
          frameCounter += 1;
          if (frameCounter % 3 === 0) {
            analyser.getByteTimeDomainData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i += 1) {
              const v = (data[i] - 128) / 128;
              sum += v * v;
            }
            const level = Math.min(1, Math.max(0.14, Math.sqrt(sum / data.length) * 2.8));
            recLevelsRef.current.push(level);
            if (recLevelsRef.current.length > 80) recLevelsRef.current.shift();
            setRecLevels([...recLevelsRef.current]);
          }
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

      const preferredMime = pickSupportedAudioMime();
      let mr: MediaRecorder;
      try {
        mr = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);
      } catch {
        mr = new MediaRecorder(stream);
      }

      recorderRef.current = mr;
      recChunksRef.current = [];
      recLevelsRef.current = [];
      recAccumMsRef.current = 0;
      recIsPausedRef.current = false;
      recActionAfterStopRef.current = "preview";

      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recChunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const action = recActionAfterStopRef.current;
        const activeSegmentMs = recIsPausedRef.current
          ? 0
          : Math.max(0, Date.now() - recSegmentStartRef.current);
        const totalMs = recAccumMsRef.current + activeSegmentMs;
        const duration = Math.min(MAX_RECORDING_SECONDS, Math.max(1, Math.round(totalMs / 1000)));
        const rawLevels = recLevelsRef.current.slice();
        const resolvedMime =
          mr.mimeType || recChunksRef.current[0]?.type || preferredMime || "audio/mp4";
        const chunks = recChunksRef.current.slice();
        stopAudioStreamCleanup();

        if (action === "cancel" || chunks.length === 0) {
          resetPreviewState(true);
          return;
        }

        const blob = new Blob(chunks, { type: resolvedMime });
        const normalizedWave = normalizeWaveformBars(rawLevels);

        if (action === "send") {
          void (async () => {
            const finalUrl = await blobToDataUrl(blob).catch(() => URL.createObjectURL(blob));
            onFinalizeAudioRef.current(finalUrl, duration, normalizedWave, resolvedMime);
            resetPreviewState(false);
          })();
          return;
        }

        const previewObjUrl = URL.createObjectURL(blob);
        recPreviewUrlRef.current = previewObjUrl;
        recPreviewBlobRef.current = blob;
        recPreviewMimeRef.current = resolvedMime;
        setRecPreviewUrl(previewObjUrl);
        setRecPreviewDuration(duration);
        setRecPreviewWaveform(normalizedWave);
        setRecState("preview");
      };

      try {
        mr.start(250);
      } catch {
        mr.start();
      }
      recSegmentStartRef.current = Date.now();
      setRecState("recording");
      setRecSec(0);

      startWaveformLoop(stream);

      recTimerRef.current = window.setInterval(() => {
        if (recorderRef.current?.state !== "recording") return;
        const elapsedMs = recAccumMsRef.current + (Date.now() - recSegmentStartRef.current);
        const sec = Math.floor(elapsedMs / 1000);
        setRecSec(Math.min(MAX_RECORDING_SECONDS, sec));
        if (sec >= MAX_RECORDING_SECONDS) {
          finishToPreview();
        }
      }, 200);
    } catch {
      stopAudioStreamCleanup();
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
    if (mr.state === "recording" && typeof mr.pause === "function") {
      recAccumMsRef.current += Math.max(0, Date.now() - recSegmentStartRef.current);
      recIsPausedRef.current = true;
      mr.pause();
      setRecState("paused");
    } else if (mr.state === "paused" && typeof mr.resume === "function") {
      recSegmentStartRef.current = Date.now();
      recIsPausedRef.current = false;
      mr.resume();
      setRecState("recording");
    }
  }, []);

  const sendDirectFromRecorder = useCallback(() => {
    const mr = recorderRef.current;
    if (!mr || mr.state === "inactive") return;
    recActionAfterStopRef.current = "send";
    mr.stop();
  }, []);

  const cancelRecording = useCallback(() => {
    if (recState === "preview") {
      resetPreviewState(true);
      return;
    }
    const mr = recorderRef.current;
    if (!mr || mr.state === "inactive") {
      stopAudioStreamCleanup();
      resetPreviewState(true);
      return;
    }
    recActionAfterStopRef.current = "cancel";
    mr.stop();
  }, [recState, resetPreviewState, stopAudioStreamCleanup]);

  const toggleRecPreviewPlayback = useCallback(() => {
    if (!recPreviewUrl) return;
    if (!recPreviewAudioRef.current) {
      recPreviewAudioRef.current = new Audio(recPreviewUrl);
      recPreviewAudioRef.current.onended = () => setRecPreviewPlaying(false);
      recPreviewAudioRef.current.onerror = () => setRecPreviewPlaying(false);
    }
    if (recPreviewPlaying) {
      recPreviewAudioRef.current.pause();
      setRecPreviewPlaying(false);
    } else {
      void recPreviewAudioRef.current.play().catch(() => setRecPreviewPlaying(false));
      setRecPreviewPlaying(true);
    }
  }, [recPreviewPlaying, recPreviewUrl]);

  const sendPreviewedAudio = useCallback(() => {
    if (!recPreviewUrl) return;
    const blob = recPreviewBlobRef.current;
    const duration = recPreviewDuration;
    const waveform = recPreviewWaveform;
    const mime = recPreviewMimeRef.current;

    if (recPreviewAudioRef.current) {
      recPreviewAudioRef.current.pause();
      recPreviewAudioRef.current = null;
    }

    if (blob) {
      void (async () => {
        const finalUrl = await blobToDataUrl(blob).catch(() => recPreviewUrl);
        onFinalizeAudioRef.current(finalUrl, duration, waveform, mime);
        resetPreviewState(finalUrl !== recPreviewUrl);
      })();
      return;
    }

    onFinalizeAudioRef.current(recPreviewUrl, duration, waveform, mime);
    resetPreviewState(false);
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
