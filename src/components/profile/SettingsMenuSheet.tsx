import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Bell,
  ChevronLeft,
  Download,
  Globe,
  Info,
  LogIn,
  LogOut,
  Moon,
  Palette,
  Shield,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CONTENT_REVIEW_MODE } from "@/lib/access-mode";
import { useI18n } from "@/lib/i18n";
import { isStandaloneApp } from "@/lib/pwa";
import type { ThemeMode } from "@/lib/theme";
import BrandLogo from "../shared/BrandLogo";

type SettingsMenuSheetProps = {
  open: boolean;
  theme: ThemeMode;
  onSetTheme: (mode: ThemeMode) => void;
  avatarUrl: string | null;
  avatarInitial: string;
  displayName: string;
  accountHandle: string;
  smartToastsEnabled: boolean;
  soundEnabled: boolean;
  mobilePushEnabled: boolean;
  mobilePushHint: string | null;
  presenceText: string;
  isAuthenticated: boolean;
  onClose: () => void;
  onOpenProfile: () => void;
  onTogglePref: (key: "toasts" | "sound") => void;
  onToggleMobilePush: () => void;
  onOpenPrivacy: () => void;
  onInstallApp: () => void;
  onOpenAbout: () => void;
  onSignOut: () => void;
  onGoToAuth: () => void;
};

export default function SettingsMenuSheet({
  open,
  theme,
  onSetTheme,
  avatarUrl,
  avatarInitial,
  displayName,
  accountHandle,
  smartToastsEnabled,
  soundEnabled,
  mobilePushEnabled,
  mobilePushHint,
  presenceText,
  isAuthenticated,
  onClose,
  onOpenProfile,
  onTogglePref,
  onToggleMobilePush,
  onOpenPrivacy,
  onInstallApp,
  onOpenAbout,
  onSignOut,
  onGoToAuth,
}: SettingsMenuSheetProps) {
  const { locale, dir, dict, setLocale } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div className="ogd-settings-backdrop" onClick={onClose} />
      <div className="ogd-settings-menu" role="menu" aria-label={dict.settings.menuLabel} dir={dir}>
        <div className="ogd-settings-head">
          <span>{dict.settings.title}</span>
          <button
            className="ogd-settings-close"
            onClick={onClose}
            aria-label={dict.settings.closeAria}
          >
            <X size={16} />
          </button>
        </div>

        <button
          type="button"
          className="ogd-settings-account"
          onClick={() => {
            onClose();
            onOpenProfile();
          }}
        >
          <span
            className="ogd-settings-av"
            style={
              avatarUrl ? { backgroundImage: `url(${avatarUrl})`, color: "transparent" } : undefined
            }
          >
            {!avatarUrl && avatarInitial}
          </span>
          <span className="ogd-settings-acc-meta">
            <strong>{displayName}</strong>
            <small dir="ltr">{accountHandle}</small>
          </span>
          <ChevronLeft size={15} className="ogd-settings-arrow" />
        </button>

        <div className="ogd-settings-group-label">{dict.settings.preferencesGroup}</div>
        <div className="ogd-settings-list">
          <div className="ogd-settings-item ogd-settings-theme-row">
            <Palette size={16} />
            <span>{dict.settings.themeLabel}</span>
            <div className="ogd-theme-segmented" role="group" aria-label={dict.settings.themeLabel}>
              <button
                type="button"
                className={`ogd-theme-opt ${theme === "dark" ? "active" : ""}`}
                onClick={() => onSetTheme("dark")}
                aria-pressed={theme === "dark"}
              >
                <Moon size={13} />
                <span>{dict.settings.themeDark}</span>
              </button>
              <button
                type="button"
                className={`ogd-theme-opt ${theme === "light" ? "active" : ""}`}
                onClick={() => onSetTheme("light")}
                aria-pressed={theme === "light"}
              >
                <Sun size={13} />
                <span>{dict.settings.themeLight}</span>
              </button>
            </div>
          </div>

          <div className="ogd-settings-item ogd-settings-theme-row">
            <Globe size={16} />
            <span>{dict.settings.languageLabel}</span>
            <div
              className="ogd-theme-segmented"
              role="group"
              aria-label={dict.settings.languageLabel}
            >
              <button
                type="button"
                className={`ogd-theme-opt ${locale === "ar" ? "active" : ""}`}
                onClick={() => setLocale("ar")}
                aria-pressed={locale === "ar"}
              >
                <span>{dict.common.arabic}</span>
              </button>
              <button
                type="button"
                className={`ogd-theme-opt ${locale === "en" ? "active" : ""}`}
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
              >
                <span>{dict.common.english}</span>
              </button>
            </div>
          </div>

          <label className="ogd-settings-item ogd-settings-toggle">
            <Bell size={16} />
            <span>{dict.settings.smartToasts}</span>
            <input
              type="checkbox"
              checked={smartToastsEnabled}
              onChange={() => onTogglePref("toasts")}
            />
            <span className={`ogd-mini-switch ${smartToastsEnabled ? "on" : ""}`} />
          </label>

          <label className="ogd-settings-item ogd-settings-toggle">
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{dict.settings.soundEffects}</span>
            <input type="checkbox" checked={soundEnabled} onChange={() => onTogglePref("sound")} />
            <span className={`ogd-mini-switch ${soundEnabled ? "on" : ""}`} />
          </label>

          <label className="ogd-settings-item ogd-settings-toggle">
            <Bell size={16} />
            <span>{dict.settings.mobilePush}</span>
            <input type="checkbox" checked={mobilePushEnabled} onChange={onToggleMobilePush} />
            <span className={`ogd-mini-switch ${mobilePushEnabled ? "on" : ""}`} />
          </label>
          {mobilePushHint && <div className="ogd-settings-push-hint">{mobilePushHint}</div>}
        </div>

        <div className="ogd-settings-group-label">{dict.settings.accountGroup}</div>
        <div className="ogd-settings-list">
          <button
            type="button"
            className="ogd-settings-item"
            onClick={() => {
              onClose();
              onOpenPrivacy();
            }}
          >
            <Shield size={16} />
            <span>{dict.settings.privacyPresence}</span>
            <span className="ogd-settings-val">{presenceText}</span>
            <ChevronLeft size={14} className="ogd-settings-arrow" />
          </button>

          {!isStandaloneApp() && (
            <button type="button" className="ogd-settings-item" onClick={onInstallApp}>
              <Download size={16} />
              <span>{dict.settings.installApp}</span>
              <ChevronLeft size={14} className="ogd-settings-arrow" />
            </button>
          )}

          <button
            type="button"
            className="ogd-settings-item"
            onClick={() => {
              onClose();
              onOpenAbout();
            }}
          >
            <Info size={16} />
            <span>{dict.settings.aboutApp}</span>
            <ChevronLeft size={14} className="ogd-settings-arrow" />
          </button>

          {isAuthenticated ? (
            <button
              type="button"
              className="ogd-settings-item warn"
              onClick={() => {
                onClose();
                onSignOut();
              }}
            >
              <LogOut size={16} />
              <span>{dict.settings.signOut}</span>
              <ChevronLeft size={14} className="ogd-settings-arrow" />
            </button>
          ) : CONTENT_REVIEW_MODE ? (
            <>
              <div className="ogd-settings-item ogd-settings-theme-row" role="note">
                <LogIn size={16} />
                <span>{dict.settings.signIn}</span>
                <span className="ogd-settings-val">{dict.settings.previewModeBadge}</span>
              </div>
              <div className="ogd-settings-push-hint">{dict.settings.previewModeHint}</div>
            </>
          ) : (
            <button
              type="button"
              className="ogd-settings-item"
              onClick={() => {
                onClose();
                onGoToAuth();
              }}
            >
              <LogIn size={16} />
              <span>{dict.settings.signIn}</span>
              <ChevronLeft size={14} className="ogd-settings-arrow" />
            </button>
          )}
        </div>

        <footer className="ogd-settings-footer">
          <BrandLogo size="sm" />
          <div className="ogd-settings-ver">{dict.settings.footerVersion}</div>
        </footer>
      </div>
    </>,
    document.body,
  );
}
