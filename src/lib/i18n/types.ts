import type { DashboardI18n } from "./types/dashboard";
import type { ChatI18n } from "./types/chat";
import type { AnimeI18n } from "./types/anime";
import type { RoomsI18n } from "./types/rooms";

export type { DashboardI18n, ChatI18n, AnimeI18n, RoomsI18n };

export type Locale = "ar" | "en";
export type Direction = "rtl" | "ltr";

export interface CommonI18n {
  meta: {
    title: string;
    dashboardTitle: string;
    roomTitle: string;
    authTitle: string;
    description: string;
    splashLabel: string;
  };
  errors: {
    notFoundCode: string;
    notFoundTitle: string;
    notFoundDesc: string;
    goHome: string;
    loadFailedTitle: string;
    loadFailedDesc: string;
    tryAgain: string;
  };
  common: {
    appName: string;
    close: string;
    back: string;
    arabic: string;
    english: string;
    shortAr: string;
    shortEn: string;
    fallbackInitial: string;
  };
  nav: {
    backHome: string;
    sectionsLabel: string;
    bottomNavLabel: string;
    messages: { desktop: string; mobile: string };
    square: { desktop: string; mobile: string };
    games: { desktop: string; mobile: string };
    anime: { desktop: string; mobile: string };
    profile: { desktop: string; mobile: string };
  };
  header: {
    quickTools: string;
    switchToLight: string;
    switchToDark: string;
    lightTitle: string;
    darkTitle: string;
    switchToEnglish: string;
    switchToArabic: string;
    notifications: string;
    settings: string;
  };
  settings: {
    menuLabel: string;
    title: string;
    closeAria: string;
    preferencesGroup: string;
    themeLabel: string;
    themeDark: string;
    themeLight: string;
    languageLabel: string;
    smartToasts: string;
    soundEffects: string;
    mobilePush: string;
    accountGroup: string;
    privacyPresence: string;
    installApp: string;
    aboutApp: string;
    signOut: string;
    signIn: string;
    previewModeBadge: string;
    previewModeHint: string;
    footerVersion: string;
  };
  roomShell: {
    notFound: string;
    backToArena: string;
  };
  auth: {
    subtitle: string;
    loginTab: string;
    registerTab: string;
    emailLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    showPasswordAria: string;
    hidePasswordAria: string;
    loginSubmit: string;
    registerSubmit: string;
    orDivider: string;
    continueWithGoogle: string;
    forgotPassword: string;
    footerTagline: string;
    signInLink: string;
    errors: {
      missingLoginFields: string;
      cloudLoginDisabled: string;
      invalidCredentials: string;
      connectionFailed: string;
      fillAllFields: string;
      passwordMismatch: string;
      cloudRegisterDisabled: string;
      registerFailed: string;
      confirmEmailSent: string;
      enterEmailFirst: string;
      resetRequiresCloud: string;
      resetFailed: string;
      resetSent: string;
      googleRequiresCloud: string;
      googleFailed: string;
      googleConnectionFailed: string;
    };
  };
}

export interface I18nDictionary extends CommonI18n {
  dashboard: DashboardI18n;
  chat: ChatI18n;
  anime: AnimeI18n;
  rooms: RoomsI18n;
}
