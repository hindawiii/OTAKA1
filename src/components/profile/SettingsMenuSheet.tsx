import { createPortal } from "react-dom";
import {
  Bell,
  ChevronLeft,
  Download,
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
import BrandLogo from "../BrandLogo";
import { isStandaloneApp } from "@/lib/pwa";
import type { ThemeMode } from "@/lib/theme";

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
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div className="ogd-settings-backdrop" onClick={onClose} />
      <div className="ogd-settings-menu" role="menu" aria-label="إعدادات التطبيق" dir="rtl">
        <div className="ogd-settings-head">
          <span>إعدادات التطبيق</span>
          <button className="ogd-settings-close" onClick={onClose} aria-label="إغلاق">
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

        <div className="ogd-settings-group-label">التفضيلات</div>
        <div className="ogd-settings-list">
          <div className="ogd-settings-item ogd-settings-theme-row">
            <Palette size={16} />
            <span>مظهر التطبيق</span>
            <div className="ogd-theme-segmented" role="group" aria-label="مظهر التطبيق">
              <button
                type="button"
                className={`ogd-theme-opt ${theme === "dark" ? "active" : ""}`}
                onClick={() => onSetTheme("dark")}
                aria-pressed={theme === "dark"}
              >
                <Moon size={13} />
                <span>ليلي</span>
              </button>
              <button
                type="button"
                className={`ogd-theme-opt ${theme === "light" ? "active" : ""}`}
                onClick={() => onSetTheme("light")}
                aria-pressed={theme === "light"}
              >
                <Sun size={13} />
                <span>نهاري دافئ</span>
              </button>
            </div>
          </div>

          <label className="ogd-settings-item ogd-settings-toggle">
            <Bell size={16} />
            <span>التنبيهات المنبثقة الذكية</span>
            <input
              type="checkbox"
              checked={smartToastsEnabled}
              onChange={() => onTogglePref("toasts")}
            />
            <span className={`ogd-mini-switch ${smartToastsEnabled ? "on" : ""}`} />
          </label>

          <label className="ogd-settings-item ogd-settings-toggle">
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>المؤثرات الصوتية</span>
            <input type="checkbox" checked={soundEnabled} onChange={() => onTogglePref("sound")} />
            <span className={`ogd-mini-switch ${soundEnabled ? "on" : ""}`} />
          </label>

          <label className="ogd-settings-item ogd-settings-toggle">
            <Bell size={16} />
            <span>إشعارات الجوال الفورية</span>
            <input type="checkbox" checked={mobilePushEnabled} onChange={onToggleMobilePush} />
            <span className={`ogd-mini-switch ${mobilePushEnabled ? "on" : ""}`} />
          </label>
          {mobilePushHint && <div className="ogd-settings-push-hint">{mobilePushHint}</div>}
        </div>

        <div className="ogd-settings-group-label">الحساب والخصوصية</div>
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
            <span>التواجد والخصوصية</span>
            <span className="ogd-settings-val">{presenceText}</span>
            <ChevronLeft size={14} className="ogd-settings-arrow" />
          </button>

          {!isStandaloneApp() && (
            <button type="button" className="ogd-settings-item" onClick={onInstallApp}>
              <Download size={16} />
              <span>تثبيت تطبيق OTAKA</span>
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
            <span>حول تطبيق OTAKA</span>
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
              <span>تسجيل الخروج</span>
              <ChevronLeft size={14} className="ogd-settings-arrow" />
            </button>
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
              <span>تسجيل الدخول</span>
              <ChevronLeft size={14} className="ogd-settings-arrow" />
            </button>
          )}
        </div>

        <footer className="ogd-settings-footer">
          <BrandLogo size="sm" />
          <div className="ogd-settings-ver">الإصدار 1.0 · منصة الأنمي وتعلم اللغات والمحادثات</div>
        </footer>
      </div>
    </>,
    document.body,
  );
}
