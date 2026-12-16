import { createContext, useContext } from "react";
import { arDict } from "./locales/ar";
import type { Direction, I18nDictionary, Locale } from "./types";

export const LOCALE_STORAGE_KEY = "otk:lang";
export const OTK_LOCALE_EVENT = "otk:lang-change";

const LOADED_DICTIONARIES: Partial<Record<Locale, I18nDictionary>> = {
  ar: arDict,
};

let pendingEnLoad: Promise<I18nDictionary> | null = null;

export function getDirection(locale: Locale): Direction {
  return locale === "en" ? "ltr" : "rtl";
}

export function getDictionary(locale: Locale): I18nDictionary {
  return LOADED_DICTIONARIES[locale] ?? arDict;
}

/**
 * Lazy-load secondary locale bundle on demand while keeping Arabic synchronous
 * as the SSR/hydration baseline.
 */
export async function loadDictionary(locale: Locale): Promise<I18nDictionary> {
  const cached = LOADED_DICTIONARIES[locale];
  if (cached) return cached;
  if (locale === "en") {
    if (!pendingEnLoad) {
      pendingEnLoad = import("./locales/en")
        .then((mod) => {
          LOADED_DICTIONARIES.en = mod.enDict;
          return mod.enDict;
        })
        .catch(() => arDict)
        .finally(() => {
          pendingEnLoad = null;
        });
    }
    return pendingEnLoad;
  }
  return arDict;
}

/**
 * Synchronous inline boot script injected into <head> before first paint
 * so saved language and RTL/LTR direction apply immediately without flash.
 */
export const LOCALE_BOOT_SCRIPT = `(function(){try{var k='${LOCALE_STORAGE_KEY}';var v=localStorage.getItem(k);var l=v==='en'?'en':'ar';var d=l==='en'?'ltr':'rtl';var r=document.documentElement;r.lang=l;r.dir=d;r.dataset.lang=l;}catch(e){}})();`;

export function loadLocale(): Locale {
  if (typeof window === "undefined") return "ar";
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (raw === "en" || raw === "ar") return raw;
  } catch {
    /* ignore storage unavailability */
  }
  if (typeof document !== "undefined" && document.documentElement.lang === "en") {
    return "en";
  }
  return "ar";
}

export function resolveLocalizedDocumentTitle(locale: Locale, pathname?: string): string {
  const dict = getDictionary(locale);
  const path = pathname ?? (typeof window !== "undefined" ? window.location.pathname : "/");
  if (path.startsWith("/dashboard")) return dict.meta.dashboardTitle;
  if (path.startsWith("/room/")) return dict.meta.roomTitle;
  if (path.startsWith("/auth")) return dict.meta.authTitle;
  if (path.startsWith("/u/")) {
    const rawHandle = path.slice(3).split("/")[0] || "";
    const handle = rawHandle.replace(/^@+/, "");
    return handle ? `${dict.meta.title} — @${handle}` : dict.meta.title;
  }
  return dict.meta.title;
}

export function applyLocale(locale: Locale): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const dir = getDirection(locale);
  root.lang = locale;
  root.dir = dir;
  root.dataset.lang = locale;

  const dict = getDictionary(locale);
  const localizedTitle = resolveLocalizedDocumentTitle(locale);
  document.title = localizedTitle;

  const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (metaDesc) {
    metaDesc.content = dict.meta.description;
  }
  const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
  if (ogTitle) {
    ogTitle.content = localizedTitle;
  }
  const ogDesc = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
  if (ogDesc) {
    ogDesc.content = dict.meta.description;
  }
}

export function saveLocale(locale: Locale): void {
  applyLocale(locale);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* ignore storage quota errors */
  }
  window.dispatchEvent(new CustomEvent<Locale>(OTK_LOCALE_EVENT, { detail: locale }));
}

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : "",
  );
}

export type I18nContextValue = {
  locale: Locale;
  dir: Direction;
  isRtl: boolean;
  dict: I18nDictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
};

export const I18nContext = createContext<I18nContextValue | null>(null);

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      locale: "ar",
      dir: "rtl",
      isRtl: true,
      dict: arDict,
      setLocale: (next: Locale) => {
        void loadDictionary(next).then(() => saveLocale(next));
      },
      toggleLocale: () => {
        const next: Locale = loadLocale() === "ar" ? "en" : "ar";
        void loadDictionary(next).then(() => saveLocale(next));
      },
    };
  }
  return ctx;
}
