export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt: () => Promise<void>;
}

const SNOOZE_KEY = "ogd:pwa:snooze-until:v1";
const DISMISSED_KEY = "ogd:pwa:dismissed:v1";
const PUSH_PREF_KEY = "ogd:pref:push-notifs:v1";
const SNOOZE_DURATION_MS = 3 * 24 * 60 * 60 * 1000;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let initialized = false;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      /* ignore */
    }
  });
}

export function subscribePwaState(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function initPwaClient(): void {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  window.addEventListener("beforeinstallprompt", (ev) => {
    ev.preventDefault();
    deferredPrompt = ev as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    try {
      window.localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      /* ignore */
    }
    notifyListeners();
  });

  if (import.meta.env.PROD && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* ignore registration error in unsupported contexts */
    });
  }
}

export function isStandaloneApp(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    nav.standalone === true
  );
}

export function isIosDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isTouchMac = ua.includes("macintosh") && "ontouchend" in window.document;
  return /iphone|ipad|ipod/.test(ua) || isTouchMac;
}

export type InstallPlatform = "ios" | "android" | "desktop";

export function detectInstallPlatform(): InstallPlatform {
  if (typeof window === "undefined") return "desktop";
  if (isIosDevice()) return "ios";
  const ua = window.navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return "android";
  return "desktop";
}

export function getDeferredInstallPrompt(): BeforeInstallPromptEvent | null {
  return deferredPrompt;
}

export async function triggerNativeInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  if (!deferredPrompt) return "unavailable";
  try {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
    if (outcome === "accepted") {
      try {
        window.localStorage.setItem(DISMISSED_KEY, "1");
      } catch {
        /* ignore */
      }
    }
    notifyListeners();
    return outcome;
  } catch {
    return "unavailable";
  }
}

export function snoozeInstallCapsule(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DURATION_MS));
  } catch {
    /* ignore */
  }
  notifyListeners();
}

export function dismissInstallCapsulePermanently(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    /* ignore */
  }
  notifyListeners();
}

export function isEmbeddedFrame(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function isInstallCapsuleEligible(): boolean {
  if (typeof window === "undefined") return false;
  if (isStandaloneApp()) return false;
  if (isEmbeddedFrame()) return false;
  try {
    if (window.localStorage.getItem(DISMISSED_KEY) === "1") return false;
    const rawSnooze = window.localStorage.getItem(SNOOZE_KEY);
    if (rawSnooze) {
      const until = Number(rawSnooze);
      if (Number.isFinite(until) && Date.now() < until) return false;
    }
  } catch {
    /* ignore */
  }
  return true;
}

export function getPushPermissionState(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return window.Notification.permission;
}

export function loadPushNotificationsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PUSH_PREF_KEY) === "1";
  } catch {
    return false;
  }
}

export function savePushNotificationsEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PUSH_PREF_KEY, enabled ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export async function dispatchMobilePushNotification(
  title: string,
  body: string,
  url = "/dashboard",
  locale: "ar" | "en" = "ar",
): Promise<void> {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (window.Notification.permission !== "granted") return;

  const dir = locale === "en" ? "ltr" : "rtl";
  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && "showNotification" in reg) {
        await reg.showNotification(title, {
          body,
          icon: "/pwa-192x192.png",
          badge: "/pwa-192x192.png",
          dir,
          lang: locale,
          data: { url },
        });
        return;
      }
    }
    new window.Notification(title, {
      body,
      icon: "/pwa-192x192.png",
      dir,
      lang: locale,
    });
  } catch {
    /* ignore notification display failures */
  }
}

export async function requestMobilePushPermission(
  locale: "ar" | "en" = "ar",
): Promise<"granted" | "denied" | "unsupported"> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  try {
    const result = await window.Notification.requestPermission();
    if (result === "granted") {
      savePushNotificationsEnabled(true);
      await dispatchMobilePushNotification(
        locale === "en" ? "OTAKA Notifications Enabled" : "تم تفعيل إشعارات OTAKA",
        locale === "en"
          ? "You will receive chat alerts and new anime episode updates on your device."
          : "ستصلك تنبيهات المحادثات وحلقات الأنمي الجديدة مباشرة على جهازك.",
        "/dashboard",
        locale,
      );
      return "granted";
    }
    savePushNotificationsEnabled(false);
    return "denied";
  } catch {
    return "denied";
  }
}
