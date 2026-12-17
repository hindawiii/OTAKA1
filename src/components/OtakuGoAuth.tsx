import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  Mail,
  Moon,
  Sun,
  User,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import { useTheme } from "@/lib/theme";
import BrandLogo from "./shared/BrandLogo";
import "./styles/otaku-go.css";

type Tab = "login" | "register";
type FeedbackState = { text: string; tone: "error" | "success" | "info" } | null;

export default function OtakuGoAuth() {
  const [tab, setTab] = useState<Tab>("login");
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { locale, dir, dict, toggleLocale } = useI18n();
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  useEffect(() => {
    if (user) void navigate({ to: "/dashboard", replace: true });
  }, [user, navigate]);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  const [pupilOffset, setPupilOffset] = useState(0);
  const [typing, setTyping] = useState(false);
  const [smile, setSmile] = useState(false);
  const [surprised, setSurprised] = useState(false);
  const [coverActive, setCoverActive] = useState(false);
  const [shake, setShake] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [regLoading, setRegLoading] = useState(false);

  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusedPasswords = useRef<Set<string>>(new Set());

  const triggerTyping = (length: number) => {
    setPupilOffset(Math.min(length * 0.5, 4));
    setSmile(length > 0);
    setTyping(true);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => setTyping(false), 300);
  };

  const onPasswordFocus = (id: string) => {
    focusedPasswords.current.add(id);
    setCoverActive(true);
  };
  const onPasswordBlur = (id: string) => {
    focusedPasswords.current.delete(id);
    if (focusedPasswords.current.size === 0) setCoverActive(false);
  };
  const onPasswordInput = (val: string) => {
    setSurprised(val.length > 0);
  };

  const switchTab = (t: Tab) => {
    setFeedback(null);
    setTab(t);
    setSurprised(t === "register");
    focusedPasswords.current.clear();
    setCoverActive(false);
  };

  const doShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (loginLoading) return;
    setFeedback(null);
    if (!loginEmail.trim() || !loginPassword.trim()) {
      doShake();
      setFeedback({ text: dict.auth.errors.missingLoginFields, tone: "error" });
      return;
    }
    if (!isSupabaseConfigured()) {
      doShake();
      setFeedback({ text: dict.auth.errors.cloudLoginDisabled, tone: "info" });
      return;
    }
    setLoginLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) {
        doShake();
        setFeedback({ text: dict.auth.errors.invalidCredentials, tone: "error" });
        return;
      }
      await navigate({ to: "/dashboard", replace: true });
    } catch {
      setFeedback({ text: dict.auth.errors.connectionFailed, tone: "error" });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (regLoading) return;
    setFeedback(null);
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim() || !regConfirm.trim()) {
      doShake();
      setFeedback({ text: dict.auth.errors.fillAllFields, tone: "error" });
      return;
    }
    if (regPassword !== regConfirm) {
      doShake();
      setFeedback({ text: dict.auth.errors.passwordMismatch, tone: "error" });
      return;
    }
    if (!isSupabaseConfigured()) {
      doShake();
      setFeedback({ text: dict.auth.errors.cloudRegisterDisabled, tone: "info" });
      return;
    }
    setRegLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: regEmail.trim(),
        password: regPassword,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
          data: { display_name: regName.trim() },
        },
      });
      if (error) {
        doShake();
        setFeedback({ text: dict.auth.errors.registerFailed, tone: "error" });
        return;
      }
      if (data.session) await navigate({ to: "/dashboard", replace: true });
      else {
        setFeedback({ text: dict.auth.errors.confirmEmailSent, tone: "success" });
      }
    } catch {
      setFeedback({ text: dict.auth.errors.connectionFailed, tone: "error" });
    } finally {
      setRegLoading(false);
    }
  };

  const forgotPassword = async () => {
    if (!loginEmail.trim()) {
      setFeedback({ text: dict.auth.errors.enterEmailFirst, tone: "info" });
      return;
    }
    if (!isSupabaseConfigured()) {
      setFeedback({ text: dict.auth.errors.resetRequiresCloud, tone: "info" });
      return;
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(loginEmail.trim(), {
        redirectTo: `${window.location.origin}/auth`,
      });
      setFeedback(
        error
          ? { text: dict.auth.errors.resetFailed, tone: "error" }
          : { text: dict.auth.errors.resetSent, tone: "success" },
      );
    } catch {
      setFeedback({ text: dict.auth.errors.connectionFailed, tone: "error" });
    }
  };

  const socialLogin = async () => {
    setFeedback(null);
    if (!isSupabaseConfigured()) {
      setFeedback({ text: dict.auth.errors.googleRequiresCloud, tone: "info" });
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth` },
      });
      if (error) setFeedback({ text: dict.auth.errors.googleFailed, tone: "error" });
    } catch {
      setFeedback({ text: dict.auth.errors.googleConnectionFailed, tone: "error" });
    }
  };

  const mouthClass = surprised ? "og-mouth surprised" : smile ? "og-mouth smile" : "og-mouth";
  const pupilStyle = { transform: `translate(calc(-50% + ${pupilOffset}px), -50%)` };
  const eyebrowStyle = { top: coverActive ? "28px" : "32px" };

  return (
    <div dir={dir} lang={locale} className="og-root">
      <div className="og-fab-row">
        <button
          type="button"
          className="og-theme-fab og-lang-fab"
          onClick={toggleLocale}
          aria-label={locale === "ar" ? dict.header.switchToEnglish : dict.header.switchToArabic}
          title={locale === "ar" ? dict.header.switchToEnglish : dict.header.switchToArabic}
        >
          {locale === "ar" ? dict.common.shortEn : dict.common.shortAr}
        </button>
        <button
          type="button"
          className="og-theme-fab"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? dict.header.switchToLight : dict.header.switchToDark}
          title={theme === "dark" ? dict.header.lightTitle : dict.header.darkTitle}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      <div className="og-container">
        <div className="og-brand-wrap">
          <BrandLogo size="lg" as="h1" />
        </div>
        <p className="og-logo-subtitle">{dict.auth.subtitle}</p>

        <div className={`og-anime-character ${typing ? "character-typing" : ""}`} dir="ltr">
          <div className="og-hair">
            <div className="og-hair-strand-left" />
            <div className="og-hair-strand-right" />
          </div>
          <div className="og-accessory" />
          <div className="og-character-head">
            <div className="og-eyebrow left" style={eyebrowStyle} />
            <div className="og-eyebrow right" style={eyebrowStyle} />
            <div className="og-eye-container">
              <div className="og-eye">
                <div className={`og-eye-cover ${coverActive ? "active" : ""}`} />
                <div className="og-pupil" style={pupilStyle} />
                <div className="og-eye-shine" />
                <div className="og-eye-shine-small" />
              </div>
              <div className="og-eye">
                <div className={`og-eye-cover ${coverActive ? "active" : ""}`} />
                <div className="og-pupil" style={pupilStyle} />
                <div className="og-eye-shine" />
                <div className="og-eye-shine-small" />
              </div>
            </div>
            <div className="og-blush left" />
            <div className="og-blush right" />
            <div className={mouthClass} />
          </div>
          <div className="og-hands">
            <div className={`og-hand ${coverActive ? "show" : ""}`} />
            <div className={`og-hand ${coverActive ? "show" : ""}`} />
          </div>
        </div>

        <div className={`og-card ${shake ? "shake" : ""}`}>
          <div className="og-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "login"}
              className={`og-tab ${tab === "login" ? "active" : ""}`}
              onClick={() => switchTab("login")}
            >
              {dict.auth.loginTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "register"}
              className={`og-tab ${tab === "register" ? "active" : ""}`}
              onClick={() => switchTab("register")}
            >
              {dict.auth.registerTab}
            </button>
          </div>

          <div className="og-form-container">
            {tab === "login" && (
              <form className="og-form active" onSubmit={handleLogin} noValidate>
                <div className="og-input-group">
                  <label className="og-input-label" htmlFor="og-login-email">
                    {dict.auth.emailLabel}
                  </label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon" aria-hidden="true">
                      <Mail size={16} />
                    </span>
                    <input
                      id="og-login-email"
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      placeholder="name@example.com"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        triggerTyping(e.target.value.length);
                      }}
                    />
                  </div>
                </div>
                <div className="og-input-group">
                  <label className="og-input-label" htmlFor="og-login-password">
                    {dict.auth.passwordLabel}
                  </label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon" aria-hidden="true">
                      <Lock size={16} />
                    </span>
                    <input
                      id="og-login-password"
                      type={showLoginPw ? "text" : "password"}
                      dir="ltr"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        onPasswordInput(e.target.value);
                      }}
                      onFocus={() => !showLoginPw && onPasswordFocus("loginPw")}
                      onBlur={() => onPasswordBlur("loginPw")}
                    />
                    <button
                      type="button"
                      className="og-password-toggle"
                      aria-label={
                        showLoginPw ? dict.auth.hidePasswordAria : dict.auth.showPasswordAria
                      }
                      onClick={() => {
                        const next = !showLoginPw;
                        setShowLoginPw(next);
                        if (next) onPasswordBlur("loginPw");
                        else if (document.activeElement?.tagName === "INPUT")
                          onPasswordFocus("loginPw");
                      }}
                    >
                      {showLoginPw ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loginLoading}
                  className={`og-submit-btn ${loginLoading ? "loading" : ""}`}
                >
                  <span className="og-btn-text">{dict.auth.loginSubmit}</span>
                  <div className="og-loading-spinner" />
                </button>
              </form>
            )}

            {tab === "register" && (
              <form className="og-form active" onSubmit={handleRegister} noValidate>
                <div className="og-input-group">
                  <label className="og-input-label" htmlFor="og-reg-name">
                    {dict.auth.displayNameLabel}
                  </label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon" aria-hidden="true">
                      <User size={16} />
                    </span>
                    <input
                      id="og-reg-name"
                      type="text"
                      autoComplete="nickname"
                      placeholder={dict.auth.displayNamePlaceholder}
                      value={regName}
                      onChange={(e) => {
                        setRegName(e.target.value);
                        triggerTyping(e.target.value.length);
                      }}
                    />
                  </div>
                </div>
                <div className="og-input-group">
                  <label className="og-input-label" htmlFor="og-reg-email">
                    {dict.auth.emailLabel}
                  </label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon" aria-hidden="true">
                      <Mail size={16} />
                    </span>
                    <input
                      id="og-reg-email"
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      placeholder="name@example.com"
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value);
                        triggerTyping(e.target.value.length);
                      }}
                    />
                  </div>
                </div>
                <div className="og-input-group">
                  <label className="og-input-label" htmlFor="og-reg-password">
                    {dict.auth.passwordLabel}
                  </label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon" aria-hidden="true">
                      <Lock size={16} />
                    </span>
                    <input
                      id="og-reg-password"
                      type={showRegPw ? "text" : "password"}
                      dir="ltr"
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        onPasswordInput(e.target.value);
                      }}
                      onFocus={() => !showRegPw && onPasswordFocus("regPw")}
                      onBlur={() => onPasswordBlur("regPw")}
                    />
                    <button
                      type="button"
                      className="og-password-toggle"
                      aria-label={
                        showRegPw ? dict.auth.hidePasswordAria : dict.auth.showPasswordAria
                      }
                      onClick={() => {
                        const next = !showRegPw;
                        setShowRegPw(next);
                        if (next) onPasswordBlur("regPw");
                      }}
                    >
                      {showRegPw ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
                <div className="og-input-group">
                  <label className="og-input-label" htmlFor="og-reg-confirm">
                    {dict.auth.confirmPasswordLabel}
                  </label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon" aria-hidden="true">
                      <KeyRound size={16} />
                    </span>
                    <input
                      id="og-reg-confirm"
                      type={showRegConfirm ? "text" : "password"}
                      dir="ltr"
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={regConfirm}
                      onChange={(e) => {
                        setRegConfirm(e.target.value);
                        onPasswordInput(e.target.value);
                      }}
                      onFocus={() => !showRegConfirm && onPasswordFocus("regConfirm")}
                      onBlur={() => onPasswordBlur("regConfirm")}
                    />
                    <button
                      type="button"
                      className="og-password-toggle"
                      aria-label={
                        showRegConfirm ? dict.auth.hidePasswordAria : dict.auth.showPasswordAria
                      }
                      onClick={() => {
                        const next = !showRegConfirm;
                        setShowRegConfirm(next);
                        if (next) onPasswordBlur("regConfirm");
                      }}
                    >
                      {showRegConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={regLoading}
                  className={`og-submit-btn ${regLoading ? "loading" : ""}`}
                >
                  <span className="og-btn-text">{dict.auth.registerSubmit}</span>
                  <div className="og-loading-spinner" />
                </button>
              </form>
            )}
          </div>

          {feedback && (
            <div
              role={feedback.tone === "error" ? "alert" : "status"}
              className={`og-feedback-banner is-${feedback.tone}`}
            >
              {feedback.tone === "error" ? (
                <AlertCircle size={16} aria-hidden="true" />
              ) : feedback.tone === "success" ? (
                <CheckCircle2 size={16} aria-hidden="true" />
              ) : (
                <Info size={16} aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
          <div className="og-divider">
            <span>{dict.auth.orDivider}</span>
          </div>

          <div className="og-social-login">
            <button type="button" className="og-social-btn" onClick={socialLogin}>
              {dict.auth.continueWithGoogle}
            </button>
          </div>

          <div className="og-forgot-password">
            <button
              type="button"
              className="og-forgot-btn"
              onClick={() => {
                void forgotPassword();
              }}
            >
              {dict.auth.forgotPassword}
            </button>
          </div>
        </div>

        <div className="og-welcome-msg">
          <span>OTAKA</span> — {dict.auth.footerTagline}
        </div>
      </div>
    </div>
  );
}
