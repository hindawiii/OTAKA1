import { r as reactExports, d as jsxDevRuntimeExports } from "../_libs/react.mjs";
import { d as useNavigate } from "../_libs/tanstack__react-router.mjs";
import { i as isSupabaseConfigured, s as supabase } from "./client-DmR2aWbg.mjs";
import { B as BrandLogo } from "./router-DrGB-vVq.mjs";
import { M as Mail, L as Lock, E as EyeOff, a as Eye, U as User, K as KeyRound } from "../_libs/lucide-react.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/supabase__supabase-js.mjs";
import "../_libs/supabase__postgrest-js.mjs";
import "../_libs/supabase__realtime-js.mjs";
import "../_libs/supabase__phoenix.mjs";
import "../_libs/supabase__storage-js.mjs";
import "../_libs/iceberg-js.mjs";
import "../_libs/supabase__auth-js.mjs";
import "tslib";
import "../_libs/supabase__functions-js.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
function useAuth() {
  const [session, setSession] = reactExports.useState(null);
  const [loading, setLoading] = reactExports.useState(() => isSupabaseConfigured());
  reactExports.useEffect(() => {
    if (!isSupabaseConfigured()) {
      setSession(null);
      setLoading(false);
      return;
    }
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    }).catch(() => {
      setSession(null);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  return { session, user: session?.user ?? null, loading };
}
function OtakuGoAuth() {
  const [tab, setTab] = reactExports.useState("login");
  const navigate = useNavigate();
  const { user } = useAuth();
  const [feedback, setFeedback] = reactExports.useState("");
  reactExports.useEffect(() => {
    if (user) void navigate({ to: "/dashboard", replace: true });
  }, [user, navigate]);
  const [loginEmail, setLoginEmail] = reactExports.useState("");
  const [loginPassword, setLoginPassword] = reactExports.useState("");
  const [showLoginPw, setShowLoginPw] = reactExports.useState(false);
  const [regName, setRegName] = reactExports.useState("");
  const [regEmail, setRegEmail] = reactExports.useState("");
  const [regPassword, setRegPassword] = reactExports.useState("");
  const [regConfirm, setRegConfirm] = reactExports.useState("");
  const [showRegPw, setShowRegPw] = reactExports.useState(false);
  const [showRegConfirm, setShowRegConfirm] = reactExports.useState(false);
  const [pupilOffset, setPupilOffset] = reactExports.useState(0);
  const [typing, setTyping] = reactExports.useState(false);
  const [smile, setSmile] = reactExports.useState(false);
  const [surprised, setSurprised] = reactExports.useState(false);
  const [coverActive, setCoverActive] = reactExports.useState(false);
  const [shake, setShake] = reactExports.useState(false);
  const [loginLoading, setLoginLoading] = reactExports.useState(false);
  const [regLoading, setRegLoading] = reactExports.useState(false);
  const typingTimeout = reactExports.useRef(null);
  const focusedPasswords = reactExports.useRef(/* @__PURE__ */ new Set());
  const starsRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    const container = starsRef.current;
    if (!container) return;
    const created = [];
    for (let i = 0; i < 80; i++) {
      const star = document.createElement("div");
      star.className = "og-star";
      star.style.left = Math.random() * 100 + "%";
      star.style.top = Math.random() * 100 + "%";
      star.style.setProperty("--duration", Math.random() * 3 + 2 + "s");
      star.style.setProperty("--opacity", String(Math.random() * 0.8 + 0.2));
      star.style.animationDelay = Math.random() * 5 + "s";
      container.appendChild(star);
      created.push(star);
    }
    const colors = ["#FF6B6B", "#4ECDC4", "#FFE66D", "#FF8E8E", "#45B7D1"];
    for (let i = 0; i < 15; i++) {
      const p = document.createElement("div");
      p.className = "og-particle";
      p.style.left = Math.random() * 100 + "%";
      p.style.bottom = "-10px";
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      p.style.animationDelay = Math.random() * 8 + "s";
      p.style.animationDuration = Math.random() * 4 + 6 + "s";
      document.body.appendChild(p);
      created.push(p);
    }
    return () => created.forEach((el) => el.remove());
  }, []);
  const triggerTyping = (length) => {
    setPupilOffset(Math.min(length * 0.5, 4));
    setSmile(length > 0);
    setTyping(true);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => setTyping(false), 300);
  };
  const onPasswordFocus = (id) => {
    focusedPasswords.current.add(id);
    setCoverActive(true);
  };
  const onPasswordBlur = (id) => {
    focusedPasswords.current.delete(id);
    if (focusedPasswords.current.size === 0) setCoverActive(false);
  };
  const onPasswordInput = (val) => {
    setSurprised(val.length > 0);
  };
  const switchTab = (t) => {
    setFeedback("");
    setTab(t);
    setSurprised(t === "register");
    focusedPasswords.current.clear();
    setCoverActive(false);
  };
  const doShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };
  const handleLogin = async (e) => {
    e.preventDefault();
    if (loginLoading) return;
    setFeedback("");
    if (!loginEmail.trim() || !loginPassword.trim()) {
      doShake();
      setFeedback("يرجى إدخال البريد الإلكتروني وكلمة المرور.");
      return;
    }
    if (!isSupabaseConfigured()) {
      doShake();
      setFeedback("خدمة تسجيل الدخول السحابية غير مفعّلة في وضع المعاينة الحالي.");
      return;
    }
    setLoginLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: loginEmail.trim(), password: loginPassword });
      if (error) {
        doShake();
        setFeedback("تعذّر الدخول. تحقق من البريد وكلمة المرور.");
        return;
      }
      await navigate({ to: "/dashboard", replace: true });
    } catch {
      setFeedback("تعذّر الاتصال. حاول مرة أخرى.");
    } finally {
      setLoginLoading(false);
    }
  };
  const handleRegister = async (e) => {
    e.preventDefault();
    if (regLoading) return;
    setFeedback("");
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim() || !regConfirm.trim()) {
      doShake();
      setFeedback("يرجى ملء جميع الحقول.");
      return;
    }
    if (regPassword !== regConfirm) {
      doShake();
      setFeedback("كلمتا المرور غير متطابقتين.");
      return;
    }
    if (!isSupabaseConfigured()) {
      doShake();
      setFeedback("خدمة إنشاء الحساب السحابية غير مفعّلة في وضع المعاينة الحالي.");
      return;
    }
    setRegLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: regEmail.trim(),
        password: regPassword,
        options: { emailRedirectTo: `${window.location.origin}/auth`, data: { display_name: regName.trim() } }
      });
      if (error) {
        doShake();
        setFeedback("تعذّر إنشاء الحساب. تحقق من البيانات وكلمة المرور.");
        return;
      }
      if (data.session) await navigate({ to: "/dashboard", replace: true });
      else setFeedback("راجع بريدك الإلكتروني لتأكيد الحساب قبل تسجيل الدخول.");
    } catch {
      setFeedback("تعذّر الاتصال. حاول مرة أخرى.");
    } finally {
      setRegLoading(false);
    }
  };
  const forgotPassword = async () => {
    if (!loginEmail.trim()) {
      setFeedback("أدخل بريدك الإلكتروني أولاً لاستعادة كلمة المرور.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setFeedback("استعادة كلمة المرور تتطلب تفعيل الاتصال السحابي.");
      return;
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(loginEmail.trim(), {
        redirectTo: `${window.location.origin}/auth`
      });
      setFeedback(error ? "تعذّر إرسال الرابط. حاول مجدداً." : "إذا كان البريد مسجلاً، فستصلك تعليمات الاستعادة.");
    } catch {
      setFeedback("تعذّر الاتصال. حاول مرة أخرى.");
    }
  };
  const socialLogin = async () => {
    setFeedback("");
    if (!isSupabaseConfigured()) {
      setFeedback("تسجيل الدخول عبر Google يتطلب تفعيل الاتصال السحابي.");
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth` }
      });
      if (error) setFeedback("تعذّر تسجيل الدخول عبر Google. حاول مجدداً.");
    } catch {
      setFeedback("تعذّر الاتصال بخدمة Google. حاول مجدداً.");
    }
  };
  const mouthClass = surprised ? "og-mouth surprised" : smile ? "og-mouth smile" : "og-mouth";
  const pupilStyle = { transform: `translate(calc(-50% + ${pupilOffset}px), -50%)` };
  const eyebrowStyle = { top: coverActive ? "28px" : "32px" };
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { dir: "rtl", lang: "ar", className: "og-root", children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-stars", ref: starsRef }, void 0, false, {
      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
      lineNumber: 219,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-shooting-star", style: { ["--top"]: "10%", ["--left"]: "80%", ["--delay"]: "0s" } }, void 0, false, {
      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
      lineNumber: 220,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-shooting-star", style: { ["--top"]: "30%", ["--left"]: "60%", ["--delay"]: "2s" } }, void 0, false, {
      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
      lineNumber: 221,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-shooting-star", style: { ["--top"]: "50%", ["--left"]: "90%", ["--delay"]: "4s" } }, void 0, false, {
      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
      lineNumber: 222,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-container", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { style: { marginBottom: 10 }, children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(BrandLogo, { size: "lg", as: "h1" }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
        lineNumber: 226,
        columnNumber: 11
      }, this) }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
        lineNumber: 225,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { className: "og-logo-subtitle", children: "تعلّم اللغات ومتابعة الأنمي في مكان واحد" }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
        lineNumber: 228,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: `og-anime-character ${typing ? "character-typing" : ""}`, children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-hair", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-hair-strand-left" }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 232,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-hair-strand-right" }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 233,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 231,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-accessory" }, void 0, false, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 235,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-character-head", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-eyebrow left", style: eyebrowStyle }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 237,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-eyebrow right", style: eyebrowStyle }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 238,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-eye-container", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-eye", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: `og-eye-cover ${coverActive ? "active" : ""}` }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 241,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-pupil", style: pupilStyle }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 242,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-eye-shine" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 243,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-eye-shine-small" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 244,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 240,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-eye", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: `og-eye-cover ${coverActive ? "active" : ""}` }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 247,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-pupil", style: pupilStyle }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 248,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-eye-shine" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 249,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-eye-shine-small" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 250,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 246,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 239,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-blush left" }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 253,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-blush right" }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 254,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: mouthClass }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 255,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 236,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-hands", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: `og-hand ${coverActive ? "show" : ""}` }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 258,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: `og-hand ${coverActive ? "show" : ""}` }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 259,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 257,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
        lineNumber: 230,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: `og-card ${shake ? "shake" : ""}`, children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-tabs", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("button", { className: `og-tab ${tab === "login" ? "active" : ""}`, onClick: () => switchTab("login"), children: "تسجيل الدخول" }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 265,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("button", { className: `og-tab ${tab === "register" ? "active" : ""}`, onClick: () => switchTab("register"), children: "إنشاء حساب" }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 268,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 264,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-form-container", children: [
          tab === "login" && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("form", { className: "og-form active", onSubmit: handleLogin, children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-group", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("label", { className: "og-input-label", children: "البريد الإلكتروني" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 277,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-wrapper", children: [
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "og-input-icon", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Mail, { size: 16 }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 279,
                  columnNumber: 53
                }, this) }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 279,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                  "input",
                  {
                    type: "email",
                    autoComplete: "email",
                    required: true,
                    placeholder: "name@example.com",
                    value: loginEmail,
                    onChange: (e) => {
                      setLoginEmail(e.target.value);
                      triggerTyping(e.target.value.length);
                    }
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                    lineNumber: 280,
                    columnNumber: 21
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 278,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 276,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-group", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("label", { className: "og-input-label", children: "كلمة المرور" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 294,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-wrapper", children: [
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "og-input-icon", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Lock, { size: 16 }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 296,
                  columnNumber: 53
                }, this) }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 296,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                  "input",
                  {
                    type: showLoginPw ? "text" : "password",
                    placeholder: "••••••••",
                    value: loginPassword,
                    onChange: (e) => {
                      setLoginPassword(e.target.value);
                      onPasswordInput(e.target.value);
                    },
                    onFocus: () => !showLoginPw && onPasswordFocus("loginPw"),
                    onBlur: () => onPasswordBlur("loginPw")
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                    lineNumber: 297,
                    columnNumber: 21
                  },
                  this
                ),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                  "button",
                  {
                    type: "button",
                    className: "og-password-toggle",
                    "aria-label": showLoginPw ? "إخفاء كلمة المرور" : "إظهار كلمة المرور",
                    onClick: () => {
                      const next = !showLoginPw;
                      setShowLoginPw(next);
                      if (next) onPasswordBlur("loginPw");
                      else if (document.activeElement?.tagName === "INPUT") onPasswordFocus("loginPw");
                    },
                    children: showLoginPw ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(EyeOff, { size: 17 }, void 0, false, {
                      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                      lineNumber: 319,
                      columnNumber: 38
                    }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Eye, { size: 17 }, void 0, false, {
                      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                      lineNumber: 319,
                      columnNumber: 61
                    }, this)
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                    lineNumber: 308,
                    columnNumber: 21
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 295,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 293,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("button", { type: "submit", disabled: loginLoading, className: `og-submit-btn ${loginLoading ? "loading" : ""}`, children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "og-btn-text", children: "تسجيل الدخول" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 324,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-loading-spinner" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 325,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 323,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 275,
            columnNumber: 15
          }, this),
          tab === "register" && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("form", { className: "og-form active", onSubmit: handleRegister, children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-group", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("label", { className: "og-input-label", children: "الاسم الظاهر" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 333,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-wrapper", children: [
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "og-input-icon", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(User, { size: 16 }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 335,
                  columnNumber: 53
                }, this) }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 335,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                  "input",
                  {
                    type: "text",
                    placeholder: "الاسم داخل الساحة",
                    value: regName,
                    onChange: (e) => {
                      setRegName(e.target.value);
                      triggerTyping(e.target.value.length);
                    }
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                    lineNumber: 336,
                    columnNumber: 21
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 334,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 332,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-group", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("label", { className: "og-input-label", children: "البريد الإلكتروني" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 348,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-wrapper", children: [
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "og-input-icon", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Mail, { size: 16 }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 350,
                  columnNumber: 53
                }, this) }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 350,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                  "input",
                  {
                    type: "email",
                    placeholder: "name@example.com",
                    value: regEmail,
                    onChange: (e) => {
                      setRegEmail(e.target.value);
                      triggerTyping(e.target.value.length);
                    }
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                    lineNumber: 351,
                    columnNumber: 21
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 349,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 347,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-group", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("label", { className: "og-input-label", children: "كلمة المرور" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 363,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-wrapper", children: [
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "og-input-icon", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Lock, { size: 16 }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 365,
                  columnNumber: 53
                }, this) }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 365,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                  "input",
                  {
                    type: showRegPw ? "text" : "password",
                    placeholder: "••••••••",
                    value: regPassword,
                    onChange: (e) => {
                      setRegPassword(e.target.value);
                      onPasswordInput(e.target.value);
                    },
                    onFocus: () => !showRegPw && onPasswordFocus("regPw"),
                    onBlur: () => onPasswordBlur("regPw")
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                    lineNumber: 366,
                    columnNumber: 21
                  },
                  this
                ),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                  "button",
                  {
                    type: "button",
                    className: "og-password-toggle",
                    "aria-label": showRegPw ? "إخفاء كلمة المرور" : "إظهار كلمة المرور",
                    onClick: () => {
                      const next = !showRegPw;
                      setShowRegPw(next);
                      if (next) onPasswordBlur("regPw");
                    },
                    children: showRegPw ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(EyeOff, { size: 17 }, void 0, false, {
                      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                      lineNumber: 387,
                      columnNumber: 36
                    }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Eye, { size: 17 }, void 0, false, {
                      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                      lineNumber: 387,
                      columnNumber: 59
                    }, this)
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                    lineNumber: 377,
                    columnNumber: 21
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 364,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 362,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-group", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("label", { className: "og-input-label", children: "تأكيد كلمة المرور" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 392,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-input-wrapper", children: [
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "og-input-icon", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(KeyRound, { size: 16 }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 394,
                  columnNumber: 53
                }, this) }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                  lineNumber: 394,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                  "input",
                  {
                    type: showRegConfirm ? "text" : "password",
                    placeholder: "••••••••",
                    value: regConfirm,
                    onChange: (e) => {
                      setRegConfirm(e.target.value);
                      onPasswordInput(e.target.value);
                    },
                    onFocus: () => !showRegConfirm && onPasswordFocus("regConfirm"),
                    onBlur: () => onPasswordBlur("regConfirm")
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                    lineNumber: 395,
                    columnNumber: 21
                  },
                  this
                ),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                  "button",
                  {
                    type: "button",
                    className: "og-password-toggle",
                    "aria-label": showRegConfirm ? "إخفاء كلمة المرور" : "إظهار كلمة المرور",
                    onClick: () => {
                      const next = !showRegConfirm;
                      setShowRegConfirm(next);
                      if (next) onPasswordBlur("regConfirm");
                    },
                    children: showRegConfirm ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(EyeOff, { size: 17 }, void 0, false, {
                      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                      lineNumber: 416,
                      columnNumber: 41
                    }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Eye, { size: 17 }, void 0, false, {
                      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                      lineNumber: 416,
                      columnNumber: 64
                    }, this)
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                    lineNumber: 406,
                    columnNumber: 21
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 393,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 391,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("button", { type: "submit", disabled: regLoading, className: `og-submit-btn ${regLoading ? "loading" : ""}`, children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "og-btn-text", children: "إنشاء الحساب" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 421,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-loading-spinner" }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
                lineNumber: 422,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
              lineNumber: 420,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
            lineNumber: 331,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 273,
          columnNumber: 11
        }, this),
        feedback && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { role: "status", className: "px-6 py-3 text-center text-sm text-foreground", children: feedback }, void 0, false, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 428,
          columnNumber: 24
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-divider", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "أو" }, void 0, false, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 429,
          columnNumber: 39
        }, this) }, void 0, false, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 429,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-social-login", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("button", { className: "og-social-btn", onClick: socialLogin, children: "المتابعة عبر Google" }, void 0, false, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 432,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 431,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-forgot-password", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("a", { href: "#", onClick: (e) => {
          e.preventDefault();
          forgotPassword();
        }, children: "نسيت كلمة المرور؟" }, void 0, false, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 438,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 437,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
        lineNumber: 263,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "og-welcome-msg", children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "OTAKA" }, void 0, false, {
          fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
          lineNumber: 443,
          columnNumber: 11
        }, this),
        " — مجتمع تعلّم اللغات ومتابعة الأنمي"
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
        lineNumber: 442,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
      lineNumber: 224,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/OtakuGoAuth.tsx",
    lineNumber: 218,
    columnNumber: 5
  }, this);
}
const SplitComponent = OtakuGoAuth;
export {
  SplitComponent as component
};
