// Web Speech API helper — uses native browser TTS (free, no library).
export type SpeakLang = "ja-JP" | "en-US" | "ar-SA";

let voicesCache: SpeechSynthesisVoice[] = [];
let voicesListenerBound = false;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const loaded = window.speechSynthesis.getVoices();
  if (loaded.length > 0) {
    voicesCache = loaded;
  }
  if (!voicesListenerBound && typeof window.speechSynthesis.addEventListener === "function") {
    voicesListenerBound = true;
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      const next = window.speechSynthesis.getVoices();
      if (next.length > 0) voicesCache = next;
    });
  } else if (!voicesCache.length && !voicesListenerBound) {
    voicesListenerBound = true;
    window.speechSynthesis.onvoiceschanged = () => {
      const next = window.speechSynthesis.getVoices();
      if (next.length > 0) voicesCache = next;
    };
  }
  return voicesCache;
}

if (typeof window !== "undefined") {
  refreshVoices();
}

export interface SpeakOptions {
  rate?: number;
}

export function speak(text: string, lang: SpeakLang = "en-US", options?: SpeakOptions) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const availableVoices = refreshVoices();
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const defaultRate = lang === "ja-JP" ? 0.88 : 0.95;
    u.rate =
      typeof options?.rate === "number" && Number.isFinite(options.rate)
        ? Math.max(0.4, Math.min(1.6, options.rate))
        : defaultRate;
    u.pitch = 1;
    const langPrefix = lang.split("-")[0];
    const v =
      availableVoices.find((voice) => voice.lang === lang) ||
      availableVoices.find((voice) => voice.lang.startsWith(langPrefix));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch (e) {
    console.warn("speak failed", e);
  }
}

export function speakSlow(text: string, lang: SpeakLang = "ja-JP") {
  speak(text, lang, { rate: lang === "ja-JP" ? 0.55 : 0.62 });
}
