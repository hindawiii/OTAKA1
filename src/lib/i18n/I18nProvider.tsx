import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  applyLocale,
  getDictionary,
  getDirection,
  I18nContext,
  loadDictionary,
  loadLocale,
  LOCALE_STORAGE_KEY,
  OTK_LOCALE_EVENT,
  saveLocale,
  type I18nContextValue,
} from "./core";
import type { I18nDictionary, Locale } from "./types";

export function I18nProvider({ children }: { children: ReactNode }) {
  // Initialize with "ar" to match SSR markup and prevent hydration mismatch;
  // useEffect syncs immediately with localStorage while LOCALE_BOOT_SCRIPT prevents layout flash.
  const [locale, setLocaleState] = useState<Locale>("ar");
  const [dict, setDict] = useState<I18nDictionary>(() => getDictionary("ar"));
  const localeRef = useRef<Locale>("ar");
  const dictRef = useRef<I18nDictionary>(dict);
  dictRef.current = dict;

  const commitLocale = useCallback(async (next: Locale, persist: boolean) => {
    localeRef.current = next;
    const loaded = await loadDictionary(next);
    if (localeRef.current !== next) return;
    setDict(loaded);
    setLocaleState(next);
    if (persist) {
      saveLocale(next);
    } else {
      applyLocale(next);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const initial = loadLocale();
    localeRef.current = initial;

    void loadDictionary(initial).then((loaded) => {
      if (cancelled || localeRef.current !== initial) return;
      setDict(loaded);
      setLocaleState(initial);
      applyLocale(initial);
    });

    const onLocaleEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<Locale>).detail;
      const next = detail === "en" || detail === "ar" ? detail : loadLocale();
      if (next === localeRef.current && loadedHas(next, dictRef.current)) return;
      void commitLocale(next, false);
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === LOCALE_STORAGE_KEY) {
        const next = loadLocale();
        void commitLocale(next, false);
      }
    };

    window.addEventListener(OTK_LOCALE_EVENT, onLocaleEvent);
    window.addEventListener("storage", onStorage);
    return () => {
      cancelled = true;
      window.removeEventListener(OTK_LOCALE_EVENT, onLocaleEvent);
      window.removeEventListener("storage", onStorage);
    };
  }, [commitLocale]);

  const setLocale = useCallback(
    (next: Locale) => {
      void commitLocale(next, true);
    },
    [commitLocale],
  );

  const toggleLocale = useCallback(() => {
    const next: Locale = localeRef.current === "ar" ? "en" : "ar";
    void commitLocale(next, true);
  }, [commitLocale]);

  const value = useMemo<I18nContextValue>(() => {
    const dir = getDirection(locale);
    return {
      locale,
      dir,
      isRtl: dir === "rtl",
      dict,
      setLocale,
      toggleLocale,
    };
  }, [locale, dict, setLocale, toggleLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function loadedHas(locale: Locale, current: I18nDictionary): boolean {
  return current === getDictionary(locale);
}
