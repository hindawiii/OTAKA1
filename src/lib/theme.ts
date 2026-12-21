import { useCallback, useEffect, useState } from "react";

export type ThemeMode = "dark" | "light";

export const THEME_STORAGE_KEY = "otk:theme";
export const OTK_THEME_EVENT = "otk:theme-change";

const THEME_META_COLOR: Record<ThemeMode, string> = {
  dark: "#090c18",
  light: "#FAF6EE",
};

/**
 * Synchronous inline boot script injected into <head> before first paint
 * so saved light/dark mode applies immediately with zero visual flash.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var k='${THEME_STORAGE_KEY}';var v=localStorage.getItem(k);var t=v==='light'?'light':'dark';var d=document.documentElement;d.dataset.theme=t;if(t==='dark'){d.classList.add('dark');}else{d.classList.remove('dark');}var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute('content',t==='light'?'${THEME_META_COLOR.light}':'${THEME_META_COLOR.dark}');}if(document.head){var p=document.createElement('link');p.rel='preload';p.as='image';p.href=t==='light'?'/dragon-enso-light.webp':'/dragon-enso-dark.webp';p.setAttribute('fetchpriority','high');document.head.appendChild(p);}}catch(e){}})();`;

export function loadTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark") return raw;
  } catch {
    /* ignore storage unavailability */
  }
  if (typeof document !== "undefined" && document.documentElement.dataset.theme === "light") {
    return "light";
  }
  return "dark";
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.classList.toggle("dark", mode === "dark");

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = THEME_META_COLOR[mode];
  }
}

export function saveTheme(mode: ThemeMode): void {
  applyTheme(mode);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    /* ignore storage quota errors */
  }
  window.dispatchEvent(new CustomEvent<ThemeMode>(OTK_THEME_EVENT, { detail: mode }));
}

export function toggleThemeMode(current?: ThemeMode): ThemeMode {
  const active = current ?? loadTheme();
  const next: ThemeMode = active === "dark" ? "light" : "dark";
  saveTheme(next);
  return next;
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(() => loadTheme());

  useEffect(() => {
    const initial = loadTheme();
    setThemeState(initial);
    applyTheme(initial);

    const onThemeEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<ThemeMode>).detail;
      if (detail === "light" || detail === "dark") {
        setThemeState(detail);
        applyTheme(detail);
      } else {
        const next = loadTheme();
        setThemeState(next);
        applyTheme(next);
      }
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === THEME_STORAGE_KEY) {
        const next = loadTheme();
        setThemeState(next);
        applyTheme(next);
      }
    };

    window.addEventListener(OTK_THEME_EVENT, onThemeEvent);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(OTK_THEME_EVENT, onThemeEvent);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    saveTheme(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      saveTheme(next);
      return next;
    });
  }, []);

  return {
    theme,
    isLight: theme === "light",
    setTheme,
    toggleTheme,
  };
}
