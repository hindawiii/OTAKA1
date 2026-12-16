import { d as jsxDevRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import { N as Navigate, L as Link, u as useRouter } from "../_libs/tanstack__react-router.mjs";
import { K as isRedirect } from "../_libs/tanstack__router-core.mjs";
import { R as Route, B as BrandLogo } from "./router-DrGB-vVq.mjs";
import { r as reactDomExports } from "../_libs/react-dom.mjs";
import { a as createServerFn, T as TSS_SERVER_FUNCTION, g as getServerFnById } from "./server-C933B1jx.mjs";
import { C as ChevronRight, P as Pencil, I as Image, T as Target, b as ChartColumn, c as Palette, d as ListChecks, e as CircleQuestionMark, S as ShieldCheck, f as Users, g as Compass, h as Languages, i as MessageSquare, B as BookOpen, j as CircleCheck, V as Volume2, R as RotateCcw, U as User, a as Eye, A as Activity, W as Wind, k as Layers, l as Clock, F as Flower2, m as Swords, n as Sparkles, o as Building2, p as Flame, H as Heart, q as Check, r as MessageCircle, G as Gamepad2, s as Tv, t as Trophy, u as LoaderCircle, v as Send, w as Lightbulb, x as FileText, Z as Zap, y as VolumeX, X, z as Award } from "../_libs/lucide-react.mjs";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
function useServerFn(serverFn) {
  const router = useRouter();
  return reactExports.useCallback(async (...args) => {
    try {
      const res = await serverFn(...args);
      if (isRedirect(res)) throw res;
      return res;
    } catch (err) {
      if (isRedirect(err)) {
        err.options._fromLocation = router.stores.location.get();
        return router.navigate(router.resolveRedirect(err).options);
      }
      throw err;
    }
  }, [router, serverFn]);
}
function ArenaSectionIcon({ active = false, size = 22 }) {
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "path",
      {
        d: "M3.5 6.5c5.5 1.4 11.5 1.4 17 0",
        stroke: "currentColor",
        strokeWidth: "2.1",
        strokeLinecap: "round"
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/components/SectionIcons.tsx",
        lineNumber: 32,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "path",
      {
        d: "M5.5 10h13",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round"
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/components/SectionIcons.tsx",
        lineNumber: 38,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "path",
      {
        d: "M7.5 7.3V20M16.5 7.3V20",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round"
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/components/SectionIcons.tsx",
        lineNumber: 44,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "path",
      {
        d: "M12 10v4.2",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round"
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/components/SectionIcons.tsx",
        lineNumber: 50,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "rect",
      {
        x: "8",
        y: "14",
        width: "8",
        height: "5.5",
        rx: "1.5",
        fill: active ? "currentColor" : "none",
        fillOpacity: active ? 0.22 : 0
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/components/SectionIcons.tsx",
        lineNumber: 56,
        columnNumber: 7
      },
      this
    )
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/SectionIcons.tsx",
    lineNumber: 31,
    columnNumber: 5
  }, this);
}
const APP_SECTIONS = [
  {
    id: "messages",
    desktopLabel: "الرسائل",
    mobileLabel: "الرسائل",
    renderIcon: (_active, size) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(MessageCircle, { size }, void 0, false, {
      fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
      lineNumber: 21,
      columnNumber: 36
    }, void 0)
  },
  {
    id: "square",
    desktopLabel: "الساحة",
    mobileLabel: "الساحة",
    renderIcon: (active, size) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(ArenaSectionIcon, { active, size }, void 0, false, {
      fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
      lineNumber: 27,
      columnNumber: 35
    }, void 0)
  },
  {
    id: "games",
    desktopLabel: "الألعاب",
    mobileLabel: "الألعاب",
    renderIcon: (_active, size) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Gamepad2, { size }, void 0, false, {
      fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
      lineNumber: 33,
      columnNumber: 36
    }, void 0)
  },
  {
    id: "anime",
    desktopLabel: "الأنمي",
    mobileLabel: "أنمي",
    renderIcon: (_active, size) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Tv, { size }, void 0, false, {
      fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
      lineNumber: 39,
      columnNumber: 36
    }, void 0)
  },
  {
    id: "profile",
    desktopLabel: "ملفي",
    mobileLabel: "ملفي",
    renderIcon: (_active, size) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(User, { size }, void 0, false, {
      fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
      lineNumber: 45,
      columnNumber: 36
    }, void 0)
  }
];
function AppShellHeader({
  activeSection,
  onSelectSection,
  rightSlot
}) {
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("header", { className: "ogd-top-bar", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogd-top-inner", children: [
    onSelectSection ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "button",
      {
        type: "button",
        className: "ogd-logo",
        onClick: () => onSelectSection("messages"),
        "aria-label": "العودة إلى رئيسية OTAKA",
        children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(BrandLogo, { size: "sm" }, void 0, false, {
          fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
          lineNumber: 70,
          columnNumber: 13
        }, this)
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
        lineNumber: 64,
        columnNumber: 11
      },
      this
    ) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      Link,
      {
        to: "/dashboard",
        search: { section: "messages" },
        className: "ogd-logo",
        style: { textDecoration: "none" },
        "aria-label": "العودة إلى رئيسية OTAKA",
        children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(BrandLogo, { size: "sm" }, void 0, false, {
          fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
          lineNumber: 80,
          columnNumber: 13
        }, this)
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
        lineNumber: 73,
        columnNumber: 11
      },
      this
    ),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("nav", { className: "ogd-desktop-nav", "aria-label": "أقسام التطبيق", children: APP_SECTIONS.map((sec) => {
      const isActive = activeSection === sec.id;
      if (onSelectSection) {
        return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
          "button",
          {
            type: "button",
            className: `ogd-desktop-link ${isActive ? "active" : ""}`,
            onClick: () => onSelectSection(sec.id),
            children: sec.desktopLabel
          },
          sec.id,
          false,
          {
            fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
            lineNumber: 89,
            columnNumber: 17
          },
          this
        );
      }
      return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        Link,
        {
          to: "/dashboard",
          search: { section: sec.id },
          className: `ogd-desktop-link ${isActive ? "active" : ""}`,
          children: sec.desktopLabel
        },
        sec.id,
        false,
        {
          fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
          lineNumber: 100,
          columnNumber: 15
        },
        this
      );
    }) }, void 0, false, {
      fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
      lineNumber: 84,
      columnNumber: 9
    }, this),
    rightSlot
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
    lineNumber: 62,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
    lineNumber: 61,
    columnNumber: 5
  }, this);
}
function AppShellBottomNav({
  activeSection,
  onSelectSection
}) {
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("nav", { className: "ogd-bottom-nav", "aria-label": "التنقل السفلي", children: APP_SECTIONS.map((sec) => {
    const isActive = activeSection === sec.id;
    if (onSelectSection) {
      return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "button",
        {
          type: "button",
          className: `ogd-nav-item ${isActive ? "active" : ""}`,
          onClick: () => onSelectSection(sec.id),
          children: [
            sec.renderIcon(isActive, 21),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: sec.mobileLabel }, void 0, false, {
              fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
              lineNumber: 140,
              columnNumber: 15
            }, this)
          ]
        },
        sec.id,
        true,
        {
          fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
          lineNumber: 133,
          columnNumber: 13
        },
        this
      );
    }
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      Link,
      {
        to: "/dashboard",
        search: { section: sec.id },
        className: `ogd-nav-item ${isActive ? "active" : ""}`,
        children: [
          sec.renderIcon(isActive, 21),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: sec.mobileLabel }, void 0, false, {
            fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
            lineNumber: 152,
            columnNumber: 13
          }, this)
        ]
      },
      sec.id,
      true,
      {
        fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
        lineNumber: 145,
        columnNumber: 11
      },
      this
    );
  }) }, void 0, false, {
    fileName: "/app/applet/src/components/shared/AppShellNav.tsx",
    lineNumber: 128,
    columnNumber: 5
  }, this);
}
let voicesCache = [];
function loadVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  voicesCache = window.speechSynthesis.getVoices();
  if (!voicesCache.length) {
    window.speechSynthesis.onvoiceschanged = () => {
      voicesCache = window.speechSynthesis.getVoices();
    };
  }
}
function speak(text, lang = "en-US") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (!voicesCache.length) loadVoices();
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = lang === "ja-JP" ? 0.85 : 0.95;
    u.pitch = 1;
    const v = voicesCache.find((v2) => v2.lang === lang) || voicesCache.find((v2) => v2.lang.startsWith(lang.split("-")[0]));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch (e) {
    console.warn("speak failed", e);
  }
}
let lockCount = 0;
let prevHtmlOverflow = "";
let prevBodyOverflow = "";
let prevBodyOverscroll = "";
function acquireLock() {
  if (typeof document === "undefined") return;
  if (lockCount === 0) {
    prevHtmlOverflow = document.documentElement.style.overflow;
    prevBodyOverflow = document.body.style.overflow;
    prevBodyOverscroll = document.body.style.overscrollBehavior;
    document.documentElement.classList.add("otk-scroll-locked");
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
  }
  lockCount += 1;
}
function releaseLock() {
  if (typeof document === "undefined") return;
  if (lockCount <= 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    document.documentElement.classList.remove("otk-scroll-locked");
    document.documentElement.style.overflow = prevHtmlOverflow;
    document.body.style.overflow = prevBodyOverflow;
    document.body.style.overscrollBehavior = prevBodyOverscroll;
  }
}
function useScrollLock(active) {
  reactExports.useEffect(() => {
    if (!active) return;
    acquireLock();
    return () => {
      releaseLock();
    };
  }, [active]);
}
const PREF_SOUND_KEY = "ogd:pref:sound";
const GLOBAL_BEST_KEY = "otaka:games:best";
const DASH_DURATION_SEC = 45;
const JP_DASH_CARDS = [
  {
    id: "jpd-1",
    badge: "هيراغانا",
    prompt: "اختر النطق الصحيح للحرف الياباني",
    target: "あ",
    speakText: "あ",
    options: ["o", "a", "i", "u"],
    correctIdx: 1,
    meaningAr: "حرف あ يُلفظ (a) وهو أول حروف الهيراغانا"
  },
  {
    id: "jpd-2",
    badge: "هيراغانا",
    prompt: "ما نطق هذا الحرف؟",
    target: "き",
    speakText: "き",
    options: ["ka", "ku", "ki", "ko"],
    correctIdx: 2,
    meaningAr: "حرف き يُلفظ (ki)"
  },
  {
    id: "jpd-3",
    badge: "هيراغانا",
    prompt: "اختر اللفظ المطابق للحرف",
    target: "し",
    speakText: "し",
    options: ["sa", "shi", "su", "so"],
    correctIdx: 1,
    meaningAr: "حرف し يُلفظ (shi) وليس si"
  },
  {
    id: "jpd-4",
    badge: "هيراغانا",
    prompt: "ما نطق حرف هيراغانا التالي؟",
    target: "つ",
    speakText: "つ",
    options: ["ta", "chi", "tsu", "te"],
    correctIdx: 2,
    meaningAr: "حرف つ يُلفظ (tsu)"
  },
  {
    id: "jpd-5",
    badge: "هيراغانا",
    prompt: "طابق الحرف مع نطقه الصحيح",
    target: "な",
    speakText: "な",
    options: ["na", "ni", "nu", "no"],
    correctIdx: 0,
    meaningAr: "حرف な يُلفظ (na)"
  },
  {
    id: "jpd-6",
    badge: "هيراغانا",
    prompt: "أي لفظ يناسب هذا الحرف؟",
    target: "ふ",
    speakText: "ふ",
    options: ["ha", "hi", "fu", "he"],
    correctIdx: 2,
    meaningAr: "حرف ふ يُلفظ (fu) بنفخة خفيفة"
  },
  {
    id: "jpd-7",
    badge: "هيراغانا",
    prompt: "اختر النطق الصحيح للحرف",
    target: "ま",
    speakText: "ま",
    options: ["mi", "mu", "me", "ma"],
    correctIdx: 3,
    meaningAr: "حرف ま يُلفظ (ma)"
  },
  {
    id: "jpd-8",
    badge: "هيراغانا",
    prompt: "ما لفظ الحرف التالي؟",
    target: "ら",
    speakText: "ら",
    options: ["ra", "ri", "ru", "re"],
    correctIdx: 0,
    meaningAr: "حرف ら يُلفظ (ra)"
  },
  {
    id: "jpd-9",
    badge: "كاتاكانا",
    prompt: "طابق حرف الكاتاكانا مع نطقه",
    target: "ア",
    speakText: "あ",
    options: ["e", "a", "o", "i"],
    correctIdx: 1,
    meaningAr: "ア هو حرف (a) في نظام الكاتاكانا للكلمات الأجنبية"
  },
  {
    id: "jpd-10",
    badge: "كاتاكانا",
    prompt: "ما نطق حرف الكاتاكانا هذا؟",
    target: "カ",
    speakText: "か",
    options: ["ka", "sa", "ta", "na"],
    correctIdx: 0,
    meaningAr: "カ يُلفظ (ka) ويقابل か في الهيراغانا"
  },
  {
    id: "jpd-11",
    badge: "كاتاكانا",
    prompt: "اختر النطق الصحيح لحرف الكاتاكانا",
    target: "サ",
    speakText: "さ",
    options: ["shi", "su", "sa", "so"],
    correctIdx: 2,
    meaningAr: "サ يُلفظ (sa)"
  },
  {
    id: "jpd-12",
    badge: "كاتاكانا",
    prompt: "ما الحرف المقابل في الهيراغانا لـ (ミ)؟",
    target: "ミ",
    speakText: "み",
    options: ["ま", "み", "む", "め"],
    correctIdx: 1,
    meaningAr: "ミ في الكاتاكانا يقابل み (mi) في الهيراغانا"
  },
  {
    id: "jpd-13",
    badge: "تعبير سريع",
    prompt: "ما معنى الكلمة اليابانية؟",
    target: "ありがとう",
    speakText: "ありがとう",
    options: ["مرحباً", "وداعاً", "شكراً", "عذراً"],
    correctIdx: 2,
    meaningAr: "ありがとう (Arigatou) = شكراً"
  },
  {
    id: "jpd-14",
    badge: "تعبير سريع",
    prompt: "ما معنى هذه التحية؟",
    target: "おはよう",
    speakText: "おはよう",
    options: ["صباح الخير", "تصبح على خير", "أراك غداً", "أهلاً"],
    correctIdx: 0,
    meaningAr: "おはよう (Ohayou) = صباح الخير"
  },
  {
    id: "jpd-15",
    badge: "تعبير سريع",
    prompt: "اختر الترجمة الصحيحة",
    target: "大丈夫",
    speakText: "だいじょうぶ",
    options: ["مستحيل", "أنا بخير / لا بأس", "ممتاز جداً", "أسرع!"],
    correctIdx: 1,
    meaningAr: "大丈夫 (Daijoubu) = أنا بخير / لا بأس"
  },
  {
    id: "jpd-16",
    badge: "مفردة أنمي",
    prompt: "ما معنى كلمة (仲間) في الأنمي؟",
    target: "仲間 (Nakama)",
    speakText: "なかま",
    options: ["عدو لدود", "رفاق / أصدقاء مقربون", "معلم قتال", "قوة خفية"],
    correctIdx: 1,
    meaningAr: "仲間 (Nakama) تعني الرفاق والأصدقاء المقرّبون"
  }
];
const EN_DASH_CARDS = [
  {
    id: "end-1",
    badge: "مفردة أنمي",
    prompt: "What does 'Protagonist' mean?",
    target: "Protagonist",
    speakText: "Protagonist",
    options: ["البطل الرئيسي", "الخصم الشرير", "المخرج الفني", "الشخصية الثانوية"],
    correctIdx: 0,
    meaningAr: "Protagonist تعني الشخصية الرئيسية أو البطل في القصة"
  },
  {
    id: "end-2",
    badge: "سرد القصة",
    prompt: "What is a 'Cliffhanger'?",
    target: "Cliffhanger",
    speakText: "Cliffhanger",
    options: ["مشهد كوميدي", "نهاية مشوقة تتركك بانتظار الحلقة القادمة", "موسيقى البداية", "حلقة ملخّص"],
    correctIdx: 1,
    meaningAr: "Cliffhanger: نهاية مشوّقة تجعلك تترقب الحلقة التالية بفارغ الصبر"
  },
  {
    id: "end-3",
    badge: "تحية يومية",
    prompt: "اختر المعنى الأدق للعبارة:",
    target: "Long time no see!",
    speakText: "Long time no see",
    options: ["أراك لاحقاً", "لم أرك منذ زمن طويل!", "حظاً موفقاً", "تفضّل بالدخول"],
    correctIdx: 1,
    meaningAr: "Long time no see = لم أرك منذ فترة طويلة!"
  },
  {
    id: "end-4",
    badge: "صوتيات",
    prompt: "أي كلمة تحتوي حرفاً صامتاً (Silent Letter)؟",
    target: "Knight",
    speakText: "Knight",
    options: ["Light (k ليس فيها)", "Knight (حرف k صامت)", "Night (n منطوقة)", "Right (r منطوقة)"],
    correctIdx: 1,
    meaningAr: "في كلمة Knight (فارس) يُكتب حرف K ولا يُنطق"
  },
  {
    id: "end-5",
    badge: "مفردات",
    prompt: "اختر المرادف الأقرب لكلمة 'Determination':",
    target: "Determination",
    speakText: "Determination",
    options: ["تردّد", "عزيمة وإصرار", "نسيان", "كسل"],
    correctIdx: 1,
    meaningAr: "Determination = العزيمة والإصرار القوي"
  },
  {
    id: "end-6",
    badge: "تعبير شائع",
    prompt: "ما معنى 'Never give up'؟",
    target: "Never give up",
    speakText: "Never give up",
    options: ["توقّف الآن", "لا تستسلم أبداً", "ابدأ من الصفر", "تجاهل الأمر"],
    correctIdx: 1,
    meaningAr: "Never give up = لا تستسلم أبداً"
  },
  {
    id: "end-7",
    badge: "مصطلح أنمي",
    prompt: "ما المقصود بـ 'Plot Twist'؟",
    target: "Plot Twist",
    speakText: "Plot Twist",
    options: ["تحول مفاجئ في مسار القصة", "مشهد قتالي طويل", "شارة النهاية", "ترجمة حرفية"],
    correctIdx: 0,
    meaningAr: "Plot Twist = انعطاف أو تحول غير متوقع في الأحداث"
  },
  {
    id: "end-8",
    badge: "قواعد سريعة",
    prompt: "اختر الكلمة الصحيحة إملائياً:",
    target: "Believe",
    speakText: "Believe",
    options: ["Beleive", "Believe", "Belive", "Bileve"],
    correctIdx: 1,
    meaningAr: "القاعدة الشائعة: i قبل e إلا بعد c — لذا Believe صحيحة"
  },
  {
    id: "end-9",
    badge: "مفردات",
    prompt: "ما معنى 'Awakening'؟",
    target: "Awakening",
    speakText: "Awakening",
    options: ["استسلام", "صحوة / إيقاظ قوة جديدة", "رحلة قصيرة", "عاصفة"],
    correctIdx: 1,
    meaningAr: "Awakening = الصحوة أو إيقاظ القوة الكامنة"
  },
  {
    id: "end-10",
    badge: "تعبير سريع",
    prompt: "ما معنى 'Count on me'؟",
    target: "Count on me",
    speakText: "Count on me",
    options: ["انتظرني بالخارج", "اعتمد عليّ", "احسب النقاط", "اتصل بي غداً"],
    correctIdx: 1,
    meaningAr: "Count on me = اعتمد عليّ وثق بي"
  },
  {
    id: "end-11",
    badge: "صوتيات",
    prompt: "كيف تنطق 'Enough'؟",
    target: "Enough",
    speakText: "Enough",
    options: ["إينو-غ", "إيناف (/ɪˈnʌf/)", "إينو-هـ", "أوناف"],
    correctIdx: 1,
    meaningAr: "المقطع gh في آخر Enough يُنطق مثل حرف (f)"
  },
  {
    id: "end-12",
    badge: "تعبير يومي",
    prompt: "اختر الترجمة الدقيقة لـ 'By the way':",
    target: "By the way",
    speakText: "By the way",
    options: ["على أي حال", "بالمناسبة", "في نهاية المطاف", "بكل تأكيد"],
    correctIdx: 1,
    meaningAr: "By the way = بالمناسبة (تُستخدم لإضافة معلومة جانبية)"
  }
];
const JP_QUOTES = [
  {
    id: "jpq-1",
    meaningAr: "أحب الأنمي كثيراً",
    translit: "Anime ga daisuki desu",
    tokens: ["アニメ", "が", "大好き", "です"],
    speakText: "アニメが大好きです",
    tipAr: "نستخدم الأداة が مع الصفة 大好き (دائسوكي = محبوب جداً)."
  },
  {
    id: "jpq-2",
    meaningAr: "اسمي أكيرا",
    translit: "Watashi no namae wa Akira desu",
    tokens: ["私", "の", "名前", "は", "アキラ", "です"],
    speakText: "私の名前はアキラです",
    tipAr: "الأداة の تربط الملكية (私 の 名前 = اسمي)، و は تحدد الموضوع."
  },
  {
    id: "jpq-3",
    meaningAr: "أنا أدرس اللغة اليابانية",
    translit: "Nihongo wo benkyou shite imasu",
    tokens: ["日本語", "を", "勉強", "して", "います"],
    speakText: "日本語を勉強しています",
    tipAr: "الأداة を (تُلفظ o) تأتي بعد المفعول به المباشر للفعل."
  },
  {
    id: "jpq-4",
    meaningAr: "أعد ذلك مرة أخرى من فضلك",
    translit: "Mou ichido onegai shimasu",
    tokens: ["もう一度", "お願い", "します"],
    speakText: "もう一度お願いします",
    tipAr: "もう一度 تعني «مرة أخرى»، و お願いします لطلب شيء بلطف."
  },
  {
    id: "jpq-5",
    meaningAr: "لا تتخلَّ عن حلمك!",
    translit: "Yume wo akiramenaide!",
    tokens: ["夢", "を", "諦めない", "で"],
    speakText: "夢を諦めないで",
    tipAr: "الصيغة ～ないで في نهاية الفعل تُستخدم للنهي اللطيف أو التشجيع."
  }
];
const EN_QUOTES = [
  {
    id: "enq-1",
    meaningAr: "لن أتخلى عن حلمي أبداً",
    translit: "تشجيع ذاتي كلاسيكي في الأنمي",
    tokens: ["I", "never", "give up", "on", "my", "dream"],
    speakText: "I never give up on my dream",
    tipAr: "الفعل المركب give up on يعني يتخلى عن أو يستسلم تجاه شيء."
  },
  {
    id: "enq-2",
    meaningAr: "لنشاهد الحلقة الجديدة معاً",
    translit: "دعوة ودّية لصديق",
    tokens: ["Let's", "watch", "the", "new", "episode", "together"],
    speakText: "Let's watch the new episode together",
    tipAr: "Let's يأتي بعدها دائماً فعل في المصدر بدون to."
  },
  {
    id: "enq-3",
    meaningAr: "شكراً لك على مساعدتك اليوم",
    translit: "تعبير امتنان مهذّب",
    tokens: ["Thank you", "for", "your", "help", "today"],
    speakText: "Thank you for your help today",
    tipAr: "يأتي حرف الجر for بعد Thank you لتوضيح سبب الشكر."
  },
  {
    id: "enq-4",
    meaningAr: "كان ذلك التحول في القصة مذهلاً حقاً",
    translit: "تعليق على حلقة مشوّقة",
    tokens: ["That", "plot twist", "was", "really", "amazing"],
    speakText: "That plot twist was really amazing",
    tipAr: "Plot twist مصطلح شائع يعني انقلاب الأحداث بشكل مفاجئ."
  },
  {
    id: "enq-5",
    meaningAr: "هل يمكنك إعادة ذلك من فضلك؟",
    translit: "سؤال مهذّب عند عدم السماع",
    tokens: ["Could you", "please", "repeat", "that", "again?"],
    speakText: "Could you please repeat that again?",
    tipAr: "Could you أكثر تهذيباً من Can you عند طلب شيء من الآخرين."
  }
];
const JP_DUELS = [
  {
    id: "jpv-1",
    category: "قواعد الجسيمات",
    prompt: "أي أداة توضع لتحديد موضوع الجملة وتُلفظ (wa) بدل (ha)؟",
    target: "私 __ 学生です",
    speakText: "わたしはがくせいです",
    options: ["は (wa)", "の (no)", "を (wo)", "に (ni)"],
    correctIdx: 0,
    explanation: "الجسيم は يُكتب ha لكنه يُنطق wa دائماً عندما يعمل كأداة للموضوع.",
    discovery: "は (wa) — أداة تحديد الموضوع"
  },
  {
    id: "jpv-2",
    category: "محادثة الأنمي",
    prompt: "ماذا تقول لشخص تقابله للمرة الأولى في اليابان؟",
    target: "はじめまして",
    speakText: "はじめまして",
    options: ["さようなら (وداعاً)", "はじめまして (تشرّفت بلقائك)", "ごめんなさい (آسف)", "いただきます (قبل الأكل)"],
    correctIdx: 1,
    explanation: "تُقال はじめまして (Hajimemashite) في بداية التعارف الأول فقط.",
    discovery: "はじめまして — تشرفت بلقائك أول مرة"
  },
  {
    id: "jpv-3",
    category: "قواعد الملكية",
    prompt: "كيف تقول «كتابي» باليابانية بربط (أنا 私) مع (كتاب 本)؟",
    target: "私 __ 本",
    speakText: "わたしのほん",
    options: ["私 が 本", "私 を 本", "私 の 本", "私 で 本"],
    correctIdx: 2,
    explanation: "الجسيم の (no) يربط اسمين للدلالة على الملكية أو الانتماء.",
    discovery: "の (no) — أداة الملكية والربط"
  },
  {
    id: "jpv-4",
    category: "فهم المسموع",
    prompt: "اضغط للاستماع ثم اختر معنى الجملة الصحيحة:",
    target: "わかりません",
    speakText: "わかりません",
    options: ["أوافقك تماماً", "لا أفهم", "أين المحطة؟", "الأمر سهل جداً"],
    correctIdx: 1,
    explanation: "Wakarimasu تعني «أفهم»، ونفيها المهذب Wakarimasen يعني «لا أفهم».",
    discovery: "わかりません — لا أفهم (صيغة مهذبة)"
  },
  {
    id: "jpv-5",
    category: "عبارات يومية",
    prompt: "ما الجملة التي تقال عند العودة إلى المنزل أو غرفة الدردشة؟",
    target: "ただいま",
    speakText: "ただいま",
    options: ["ただいま (لقد عدت)", "おやすみ (تصبح على خير)", "しつれいします (عن إذنك)", "がんばれ (ابذل جهدك)"],
    correctIdx: 0,
    explanation: "يقول العائد ただいま (Tadaima) ويرد عليه الباقون بـ おかえり (Okaeri = أهلاً بعودتك).",
    discovery: "ただいま / おかえり — تحية العودة الشهيرة"
  },
  {
    id: "jpv-6",
    category: "أدب الاستفهام",
    prompt: "ما الحرف الذي يوضع في نهاية الجملة اليابانية لتحويلها إلى سؤال؟",
    target: "お元気ですか",
    speakText: "おげんきですか",
    options: ["よ (yo)", "ね (ne)", "か (ka)", "な (na)"],
    correctIdx: 2,
    explanation: "إضافة か (ka) في نهاية الجملة المهذبة يقوم مقام علامة الاستفهام.",
    discovery: "か (ka) — علامة الاستفهام في آخر الجملة"
  }
];
const EN_DUELS = [
  {
    id: "env-1",
    category: "الأزمنة",
    prompt: "اختر التصريف الصحيح للمضارع البسيط مع الضمير المفرد (She):",
    target: "She ... anime every night.",
    speakText: "She watches anime every night",
    options: ["watch", "watches", "watching", "watched"],
    correctIdx: 1,
    explanation: "نضيف -es للأفعال المنتهية بـ ch/sh/s/x مع الفاعل المفرد الغائب (He/She/It).",
    discovery: "Watches — إضافة es مع المفرد الغائب"
  },
  {
    id: "env-2",
    category: "الأفعال المساعدة",
    prompt: "أكمل جملة المضارع المستمر بشكل صحيح:",
    target: "I ... watching the new episode right now.",
    speakText: "I am watching the new episode right now",
    options: ["is", "are", "am", "were"],
    correctIdx: 2,
    explanation: "الضمير I يرتبط دائماً بـ am في المضارع المستمر للدلالة على حدث جارٍ الآن.",
    discovery: "I am + V-ing — المضارع المستمر"
  },
  {
    id: "env-3",
    category: "مصطلحات الأنمي",
    prompt: "ما معنى عبارة 'Filler episode' بين محبي الأنمي؟",
    target: "Filler episode",
    speakText: "Filler episode",
    options: ["حلقة حاسمة في القصة", "حلقة جانبية غير مقتبسة من المانغا", "الحلقة الأخيرة", "عرض تشويقي قصير"],
    correctIdx: 1,
    explanation: "حلقات Filler تُضاف لإعطاء المانغا وقتاً للتقدم دون تغيير مسار القصة الرئيسي.",
    discovery: "Filler — الحلقات الجانبية خارج مسار المانغا"
  },
  {
    id: "env-4",
    category: "حروف الجر",
    prompt: "اختر حرف الجر المناسب مع كلمة 'excited':",
    target: "I am so excited ... the finale!",
    speakText: "I am so excited about the finale",
    options: ["excited on", "excited about", "excited at", "excited of"],
    correctIdx: 1,
    explanation: "نستخدم excited about للتعبير عن الحماس تجاه حدث أو شيء قادم.",
    discovery: "Excited about — متحمس لـ..."
  },
  {
    id: "env-5",
    category: "المقارنة",
    prompt: "أي جملة مقارنة مكتوبة بشكل سليم نحوياً؟",
    target: "Season 2 is ... than Season 1.",
    speakText: "Season two is better than season one",
    options: ["more good", "gooder", "better", "best"],
    correctIdx: 2,
    explanation: "الصفة good غير منتظمة؛ صيغة المقارنة منها better وصيغة التفضيل best.",
    discovery: "Good → Better → Best"
  },
  {
    id: "env-6",
    category: "التعابير الاصطلاحية",
    prompt: "ماذا تعني عبارة 'Piece of cake' في المحادثة اليومية؟",
    target: "This quiz is a piece of cake!",
    speakText: "This quiz is a piece of cake",
    options: ["أمر في غاية السهولة", "شيء لذيذ جداً", "مشكلة معقدة", "وقت الاستراحة"],
    correctIdx: 0,
    explanation: "تعبير مجازي شائع يعني أن المهمة سهلة للغاية ولا تحتاج مجهوداً شاقاً.",
    discovery: "Piece of cake — سهل للغاية"
  }
];
function shuffleList(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function scrambleTokens(tokens) {
  const idxs = tokens.map((_, i) => i);
  if (idxs.length <= 1) return idxs;
  let shuffled = shuffleList(idxs);
  if (shuffled.every((v, i) => v === idxs[i])) {
    shuffled = [...shuffled.slice(1), shuffled[0]];
  }
  return shuffled;
}
function readBestScore(roomId, mode) {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(`ogd:lang:game:best:${roomId}:${mode}`);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}
function writeBestScore(roomId, mode, score) {
  if (typeof window === "undefined") return false;
  let isNew = false;
  try {
    const prev = readBestScore(roomId, mode);
    if (score > prev) {
      window.localStorage.setItem(`ogd:lang:game:best:${roomId}:${mode}`, String(score));
      isNew = true;
    }
    const globalRaw = window.localStorage.getItem(GLOBAL_BEST_KEY);
    const globalPrev = globalRaw ? Number.parseInt(globalRaw, 10) : 0;
    if (score > (Number.isFinite(globalPrev) ? globalPrev : 0)) {
      window.localStorage.setItem(GLOBAL_BEST_KEY, String(score));
    }
  } catch {
  }
  return isNew;
}
function LanguageQuizModal({
  roomId,
  color = "#4ECDC4",
  colorAlt = "#3aa89e",
  onClose
}) {
  const [activeMode, setActiveMode] = reactExports.useState(null);
  const [soundOn, setSoundOn] = reactExports.useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.localStorage.getItem(PREF_SOUND_KEY) !== "false";
    } catch {
      return true;
    }
  });
  const [score, setScore] = reactExports.useState(0);
  const [streak, setStreak] = reactExports.useState(0);
  const [maxStreak, setMaxStreak] = reactExports.useState(0);
  const [correctCount, setCorrectCount] = reactExports.useState(0);
  const [answeredCount, setAnsweredCount] = reactExports.useState(0);
  const [finished, setFinished] = reactExports.useState(false);
  const [isNewRecord, setIsNewRecord] = reactExports.useState(false);
  const [discoveries, setDiscoveries] = reactExports.useState([]);
  const [bests, setBests] = reactExports.useState(() => ({
    kana_dash: roomId === "jp" || roomId === "en" ? readBestScore(roomId, "kana_dash") : 0,
    quote_builder: roomId === "jp" || roomId === "en" ? readBestScore(roomId, "quote_builder") : 0,
    vocab_duel: roomId === "jp" || roomId === "en" ? readBestScore(roomId, "vocab_duel") : 0
  }));
  const [dashDeck, setDashDeck] = reactExports.useState([]);
  const [dashIdx, setDashIdx] = reactExports.useState(0);
  const [dashTimeLeft, setDashTimeLeft] = reactExports.useState(DASH_DURATION_SEC);
  const [dashFlash, setDashFlash] = reactExports.useState(null);
  const dashTimeoutRef = reactExports.useRef(null);
  const [quoteIdx, setQuoteIdx] = reactExports.useState(0);
  const [bankOrder, setBankOrder] = reactExports.useState([]);
  const [pickedIndices, setPickedIndices] = reactExports.useState([]);
  const [showQuoteHint, setShowQuoteHint] = reactExports.useState(false);
  const [quoteVerdict, setQuoteVerdict] = reactExports.useState(null);
  const [duelIdx, setDuelIdx] = reactExports.useState(0);
  const [duelSelected, setDuelSelected] = reactExports.useState(null);
  useScrollLock(roomId === "jp" || roomId === "en");
  const isSupportedRoom = roomId === "jp" || roomId === "en";
  const lang = roomId === "jp" ? "ja-JP" : "en-US";
  const quoteRounds = reactExports.useMemo(() => roomId === "jp" ? JP_QUOTES : EN_QUOTES, [roomId]);
  const duelQuestions = reactExports.useMemo(() => roomId === "jp" ? JP_DUELS : EN_DUELS, [roomId]);
  const maybeSpeak = reactExports.useCallback(
    (text) => {
      if (!soundOn || !text) return;
      speak(text, lang);
    },
    [soundOn, lang]
  );
  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(PREF_SOUND_KEY, String(next));
      } catch {
      }
      if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };
  const refreshBests = reactExports.useCallback(() => {
    if (roomId !== "jp" && roomId !== "en") return;
    setBests({
      kana_dash: readBestScore(roomId, "kana_dash"),
      quote_builder: readBestScore(roomId, "quote_builder"),
      vocab_duel: readBestScore(roomId, "vocab_duel")
    });
  }, [roomId]);
  const finishGame = reactExports.useCallback(
    (mode, finalScore) => {
      if (roomId !== "jp" && roomId !== "en") return;
      if (dashTimeoutRef.current !== null) {
        window.clearTimeout(dashTimeoutRef.current);
        dashTimeoutRef.current = null;
      }
      const record = writeBestScore(roomId, mode, finalScore);
      setIsNewRecord(record);
      refreshBests();
      setFinished(true);
    },
    [roomId, refreshBests]
  );
  const startMode = reactExports.useCallback(
    (mode) => {
      if (dashTimeoutRef.current !== null) {
        window.clearTimeout(dashTimeoutRef.current);
        dashTimeoutRef.current = null;
      }
      setActiveMode(mode);
      setScore(0);
      setStreak(0);
      setMaxStreak(0);
      setCorrectCount(0);
      setAnsweredCount(0);
      setFinished(false);
      setIsNewRecord(false);
      setDiscoveries([]);
      if (mode === "kana_dash") {
        const cards = shuffleList(roomId === "jp" ? JP_DASH_CARDS : EN_DASH_CARDS);
        setDashDeck(cards);
        setDashIdx(0);
        setDashTimeLeft(DASH_DURATION_SEC);
        setDashFlash(null);
        if (cards[0]) {
          maybeSpeak(cards[0].speakText);
        }
      } else if (mode === "quote_builder") {
        setQuoteIdx(0);
        setPickedIndices([]);
        setShowQuoteHint(false);
        setQuoteVerdict(null);
        setBankOrder(scrambleTokens(quoteRounds[0].tokens));
      } else {
        setDuelIdx(0);
        setDuelSelected(null);
      }
    },
    [roomId, quoteRounds, maybeSpeak]
  );
  reactExports.useEffect(() => {
    return () => {
      if (dashTimeoutRef.current !== null) {
        window.clearTimeout(dashTimeoutRef.current);
      }
    };
  }, []);
  reactExports.useEffect(() => {
    if (activeMode !== "kana_dash" || finished || !isSupportedRoom) return;
    if (dashTimeLeft <= 0) {
      finishGame("kana_dash", score);
      return;
    }
    const timer = window.setTimeout(() => {
      setDashTimeLeft((t) => Math.max(0, t - 1));
    }, 1e3);
    return () => window.clearTimeout(timer);
  }, [activeMode, finished, isSupportedRoom, dashTimeLeft, finishGame, score]);
  reactExports.useEffect(() => {
    refreshBests();
  }, [refreshBests]);
  if (!isSupportedRoom) return null;
  const currentDash = dashDeck[dashIdx % Math.max(1, dashDeck.length)];
  const currentQuote = quoteRounds[quoteIdx];
  const currentDuel = duelQuestions[duelIdx];
  const handleDashAnswer = (optIdx) => {
    if (dashFlash !== null || finished || !currentDash) return;
    setDashFlash(optIdx);
    const isCorrect = optIdx === currentDash.correctIdx;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? 15 + Math.min(25, streak * 5) : 0;
    const nextScore = score + gained;
    setScore(nextScore);
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);
    setDiscoveries((prev) => {
      if (prev.some((d) => d.native === currentDash.target)) return prev;
      return [
        ...prev,
        {
          native: currentDash.target,
          sub: currentDash.options[currentDash.correctIdx],
          meaning: currentDash.meaningAr,
          correct: isCorrect
        }
      ];
    });
    dashTimeoutRef.current = window.setTimeout(() => {
      setDashFlash(null);
      const nextIdx = dashIdx + 1;
      setDashIdx(nextIdx);
      const nextCard = dashDeck[nextIdx % Math.max(1, dashDeck.length)];
      if (nextCard) maybeSpeak(nextCard.speakText);
    }, 380);
  };
  const handlePickToken = (tokenIdx) => {
    if (quoteVerdict !== null) return;
    if (pickedIndices.includes(tokenIdx)) return;
    setPickedIndices((prev) => [...prev, tokenIdx]);
  };
  const handleRemoveToken = (slotIdx) => {
    if (quoteVerdict !== null) return;
    setPickedIndices((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };
  const handleCheckQuote = () => {
    if (!currentQuote || quoteVerdict !== null) return;
    if (pickedIndices.length !== currentQuote.tokens.length) return;
    const assembled = pickedIndices.map((i) => currentQuote.tokens[i]).join(" ");
    const targetSentence = currentQuote.tokens.join(" ");
    const isCorrect = assembled === targetSentence;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? 30 + Math.min(20, streak * 5) : 0;
    setQuoteVerdict(isCorrect ? "correct" : "wrong");
    setScore((s) => s + gained);
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);
    maybeSpeak(currentQuote.speakText);
    setDiscoveries((prev) => [
      ...prev,
      {
        native: currentQuote.speakText,
        sub: currentQuote.translit,
        meaning: currentQuote.meaningAr,
        correct: isCorrect
      }
    ]);
  };
  const handleNextQuote = () => {
    const nextIdx = quoteIdx + 1;
    if (nextIdx >= quoteRounds.length) {
      finishGame("quote_builder", score);
      return;
    }
    setQuoteIdx(nextIdx);
    setPickedIndices([]);
    setShowQuoteHint(false);
    setQuoteVerdict(null);
    setBankOrder(scrambleTokens(quoteRounds[nextIdx].tokens));
  };
  const handleDuelSelect = (optIdx) => {
    if (duelSelected !== null || !currentDuel) return;
    setDuelSelected(optIdx);
    const isCorrect = optIdx === currentDuel.correctIdx;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? 20 + Math.min(20, streak * 5) : 0;
    setScore((s) => s + gained);
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);
    maybeSpeak(currentDuel.speakText);
    setDiscoveries((prev) => [
      ...prev,
      {
        native: currentDuel.discovery,
        sub: currentDuel.category,
        meaning: currentDuel.explanation,
        correct: isCorrect
      }
    ]);
  };
  const handleNextDuel = () => {
    const nextIdx = duelIdx + 1;
    if (nextIdx >= duelQuestions.length) {
      finishGame("vocab_duel", score);
      return;
    }
    setDuelIdx(nextIdx);
    setDuelSelected(null);
  };
  const modeMeta = {
    kana_dash: {
      title: roomId === "jp" ? "تحدي الكانا والنطق السريع" : "تحدي السرعة الصوتية والمفردات",
      subtitle: roomId === "jp" ? "سباق 45 ثانية لمطابقة حروف الهيراغانا والكاتاكانا وعبارات الأنمي مع السماع الفوري." : "سباق 45 ثانية لاختبار الصوتيات، الكلمات السريعة، ومصطلحات الأنمي.",
      badge: "45 ثانية • سرعة",
      icon: Zap
    },
    quote_builder: {
      title: "بناء جمل الأنمي واليوميات",
      subtitle: "رتّب الكلمات المبعثرة لبناء جملة طبيعية صحيحة واكشف القاعدة اللغوية خلفها.",
      badge: `${quoteRounds.length} جمل • تركيب`,
      icon: Layers
    },
    vocab_duel: {
      title: "مبارزة المفردات والقواعد",
      subtitle: "جولات ذكية تجمع الجسيمات والقواعد الأساسية مع كلمات جديدة قابلة للاستماع.",
      badge: `${duelQuestions.length} جولات • إتقان`,
      icon: BookOpen
    }
  };
  const accuracyPct = answeredCount > 0 ? Math.round(correctCount / answeredCount * 100) : 0;
  const modalNode = /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-backdrop", onClick: onClose, children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
    "div",
    {
      className: "lr-quiz-modal",
      onClick: (e) => e.stopPropagation(),
      role: "dialog",
      "aria-modal": "true",
      "aria-label": roomId === "jp" ? "ساحة ألعاب اللغة اليابانية" : "ساحة ألعاب اللغة الإنجليزية",
      children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-head", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-head-start", children: [
            activeMode && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-quiz-icon-btn",
                onClick: () => {
                  if (dashTimeoutRef.current !== null) {
                    window.clearTimeout(dashTimeoutRef.current);
                    dashTimeoutRef.current = null;
                  }
                  setActiveMode(null);
                  setFinished(false);
                },
                "aria-label": "العودة لقائمة الألعاب",
                title: "تغيير اللعبة",
                children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(ChevronRight, { size: 18 }, void 0, false, {
                  fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                  lineNumber: 995,
                  columnNumber: 17
                }, this)
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 981,
                columnNumber: 15
              },
              this
            ),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-title", style: { color }, children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Sparkles, { size: 18 }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 999,
                columnNumber: 15
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: activeMode ? modeMeta[activeMode].title : roomId === "jp" ? "ساحة ألعاب اليابانية" : "ساحة ألعاب الإنجليزية" }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1e3,
                columnNumber: 15
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 998,
              columnNumber: 13
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 979,
            columnNumber: 11
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-head-actions", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: `lr-quiz-icon-btn ${soundOn ? "active" : ""}`,
                onClick: toggleSound,
                "aria-label": soundOn ? "كتم النطق الصوتي" : "تفعيل النطق الصوتي",
                title: soundOn ? "النطق التلقائي مفعّل" : "النطق التلقائي مكتوم",
                children: soundOn ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 17 }, void 0, false, {
                  fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                  lineNumber: 1018,
                  columnNumber: 26
                }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(VolumeX, { size: 17 }, void 0, false, {
                  fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                  lineNumber: 1018,
                  columnNumber: 50
                }, this)
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1011,
                columnNumber: 13
              },
              this
            ),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("button", { type: "button", className: "lr-quiz-icon-btn", onClick: onClose, "aria-label": "إغلاق", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(X, { size: 17 }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1021,
              columnNumber: 15
            }, this) }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1020,
              columnNumber: 13
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1010,
            columnNumber: 11
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
          lineNumber: 978,
          columnNumber: 9
        }, this),
        !activeMode && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-arena-lobby", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { className: "lr-arena-intro", children: "اختر أسلوب التحدي المناسب لك الآن؛ كل لعبة تمنحك نقاطاً إضافية وتساعدك على حفظ النطق واكتشاف كلمات جديدة." }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1029,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-arena-grid", children: ["kana_dash", "quote_builder", "vocab_duel"].map((modeKey) => {
            const info = modeMeta[modeKey];
            const Icon = info.icon;
            const modeBest = bests[modeKey];
            return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-arena-card",
                onClick: () => startMode(modeKey),
                style: { borderColor: `${color}44` },
                children: [
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-arena-card-top", children: [
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                      "span",
                      {
                        className: "lr-arena-icon",
                        style: { background: `linear-gradient(135deg, ${color}33, ${colorAlt}22)`, color },
                        children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Icon, { size: 20 }, void 0, false, {
                          fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                          lineNumber: 1051,
                          columnNumber: 25
                        }, this)
                      },
                      void 0,
                      false,
                      {
                        fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                        lineNumber: 1047,
                        columnNumber: 23
                      },
                      this
                    ),
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-arena-badge", children: info.badge }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                      lineNumber: 1053,
                      columnNumber: 23
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1046,
                    columnNumber: 21
                  }, this),
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-arena-card-title", children: info.title }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1055,
                    columnNumber: 21
                  }, this),
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { className: "lr-arena-card-sub", children: info.subtitle }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1056,
                    columnNumber: 21
                  }, this),
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-arena-card-foot", children: [
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-arena-best", children: [
                      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Trophy, { size: 13 }, void 0, false, {
                        fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                        lineNumber: 1059,
                        columnNumber: 25
                      }, this),
                      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                        "الأفضل: ",
                        modeBest
                      ] }, void 0, true, {
                        fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                        lineNumber: 1060,
                        columnNumber: 25
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                      lineNumber: 1058,
                      columnNumber: 23
                    }, this),
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-arena-play", style: { color }, children: "العب الآن" }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                      lineNumber: 1062,
                      columnNumber: 23
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1057,
                    columnNumber: 21
                  }, this)
                ]
              },
              modeKey,
              true,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1039,
                columnNumber: 19
              },
              this
            );
          }) }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1033,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
          lineNumber: 1028,
          columnNumber: 11
        }, this),
        activeMode && finished && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-result", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-result-hero", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Award, { size: 46, className: "lr-quiz-trophy" }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1077,
              columnNumber: 15
            }, this),
            isNewRecord && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-new-record-badge", children: "رقم قياسي جديد!" }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1079,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { children: "أحسنت! انتهت الجولة" }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1081,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { children: modeMeta[activeMode].title }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1082,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1076,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-result-stats", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-stat-box", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-stat-label", children: "النقاط" }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1087,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("strong", { className: "lr-stat-val", style: { color }, children: score }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1088,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1086,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-stat-box", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-stat-label", children: "الدقة" }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1091,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("strong", { className: "lr-stat-val", children: [
                accuracyPct,
                "%"
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1092,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1090,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-stat-box", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-stat-label", children: "أطول سلسلة" }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1095,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("strong", { className: "lr-stat-val", children: [
                "x",
                maxStreak
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1096,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1094,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1085,
            columnNumber: 13
          }, this),
          discoveries.length > 0 && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-discoveries", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-discoveries-head", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(BookOpen, { size: 15, style: { color } }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1103,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                "مراجعة السريعة (",
                discoveries.length,
                ") — اضغط للاستماع"
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1104,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1102,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-discoveries-list", children: discoveries.slice(0, 8).map((item, idx) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: `lr-discovery-row ${item.correct ? "ok" : "miss"}`,
                onClick: () => speak(item.native, lang),
                children: [
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-discovery-main", children: [
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-discovery-native", children: item.native }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                      lineNumber: 1115,
                      columnNumber: 25
                    }, this),
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-discovery-meaning", children: item.meaning }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                      lineNumber: 1116,
                      columnNumber: 25
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1114,
                    columnNumber: 23
                  }, this),
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 15, style: { color, flexShrink: 0 } }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1118,
                    columnNumber: 23
                  }, this)
                ]
              },
              `${item.native}-${idx}`,
              true,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1108,
                columnNumber: 21
              },
              this
            )) }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1106,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1101,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-result-actions", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-quiz-restart",
                style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` },
                onClick: () => startMode(activeMode),
                children: [
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(RotateCcw, { size: 16 }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1132,
                    columnNumber: 17
                  }, this),
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "إعادة نفس اللعبة" }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1133,
                    columnNumber: 17
                  }, this)
                ]
              },
              void 0,
              true,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1126,
                columnNumber: 15
              },
              this
            ),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-quiz-secondary",
                onClick: () => {
                  setActiveMode(null);
                  setFinished(false);
                },
                children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "اختيار لعبة أخرى" }, void 0, false, {
                  fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                  lineNumber: 1143,
                  columnNumber: 17
                }, this)
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1135,
                columnNumber: 15
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1125,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
          lineNumber: 1075,
          columnNumber: 11
        }, this),
        activeMode === "kana_dash" && !finished && currentDash && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-body", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-hud-bar", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: `lr-hud-pill ${dashTimeLeft <= 10 ? "danger" : ""}`, children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Clock, { size: 14 }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1154,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                dashTimeLeft,
                "ث"
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1155,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1153,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-hud-pill", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Trophy, { size: 14, style: { color } }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1158,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                score,
                " نقطة"
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1159,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1157,
              columnNumber: 15
            }, this),
            streak >= 2 && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-hud-pill streak", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Flame, { size: 14 }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1163,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                "سلسلة x",
                streak
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1164,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1162,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1152,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-timer-track", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
            "div",
            {
              className: "lr-timer-fill",
              style: {
                width: `${Math.round(dashTimeLeft / DASH_DURATION_SEC * 100)}%`,
                background: dashTimeLeft <= 10 ? "#ef4444" : `linear-gradient(90deg, ${color}, ${colorAlt})`
              }
            },
            void 0,
            false,
            {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1170,
              columnNumber: 15
            },
            this
          ) }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1169,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-prompt", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-prompt-chip", children: currentDash.badge }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1180,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { children: currentDash.prompt }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1181,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-quiz-target lr-quiz-target-xl",
                onClick: () => speak(currentDash.speakText, lang),
                title: "اضغط لسماع النطق",
                children: [
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: currentDash.target }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1188,
                    columnNumber: 17
                  }, this),
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 16 }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1189,
                    columnNumber: 17
                  }, this)
                ]
              },
              void 0,
              true,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1182,
                columnNumber: 15
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1179,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-dash-options", children: currentDash.options.map((opt, i) => {
            let stateCls = "";
            if (dashFlash !== null) {
              if (i === currentDash.correctIdx) stateCls = "correct";
              else if (i === dashFlash) stateCls = "wrong";
            }
            return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: `lr-quiz-option ${stateCls}`,
                onClick: () => handleDashAnswer(i),
                disabled: dashFlash !== null,
                children: [
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: opt }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1208,
                    columnNumber: 21
                  }, this),
                  dashFlash !== null && i === currentDash.correctIdx && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(CircleCheck, { size: 16, className: "lr-opt-icon" }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1210,
                    columnNumber: 23
                  }, this)
                ]
              },
              `${currentDash.id}-${i}`,
              true,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1201,
                columnNumber: 19
              },
              this
            );
          }) }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1193,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
          lineNumber: 1151,
          columnNumber: 11
        }, this),
        activeMode === "quote_builder" && !finished && currentQuote && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-body", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-hud-bar", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-hud-pill", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
              "الجملة ",
              quoteIdx + 1,
              " من ",
              quoteRounds.length
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1224,
              columnNumber: 17
            }, this) }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1223,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-hud-pill", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Trophy, { size: 14, style: { color } }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1227,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                score,
                " نقطة"
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1228,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1226,
              columnNumber: 15
            }, this),
            streak >= 2 && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-hud-pill streak", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Flame, { size: 14 }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1232,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                "x",
                streak
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1233,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1231,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1222,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-prompt", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-prompt-chip", children: "رتّب الجملة الصحيحة" }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1239,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { children: currentQuote.meaningAr }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1240,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quote-tools", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                "button",
                {
                  type: "button",
                  className: "lr-mini-btn",
                  onClick: () => setShowQuoteHint((h) => !h),
                  children: [
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Lightbulb, { size: 14 }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                      lineNumber: 1247,
                      columnNumber: 19
                    }, this),
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: showQuoteHint ? "إخفاء التلميح" : "تلميح النطق" }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                      lineNumber: 1248,
                      columnNumber: 19
                    }, this)
                  ]
                },
                void 0,
                true,
                {
                  fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                  lineNumber: 1242,
                  columnNumber: 17
                },
                this
              ),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                "button",
                {
                  type: "button",
                  className: "lr-mini-btn",
                  onClick: () => speak(currentQuote.speakText, lang),
                  children: [
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 14 }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                      lineNumber: 1255,
                      columnNumber: 19
                    }, this),
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "استمع للجملة" }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                      lineNumber: 1256,
                      columnNumber: 19
                    }, this)
                  ]
                },
                void 0,
                true,
                {
                  fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                  lineNumber: 1250,
                  columnNumber: 17
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1241,
              columnNumber: 15
            }, this),
            showQuoteHint && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quote-hint", children: currentQuote.translit }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1259,
              columnNumber: 33
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1238,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
            "div",
            {
              className: `lr-quote-tray ${quoteVerdict || ""}`,
              dir: "ltr",
              lang: roomId === "jp" ? "ja" : "en",
              children: pickedIndices.length === 0 ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-quote-placeholder", children: "اضغط على الكلمات بالأسفل لتكوين الجملة..." }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1269,
                columnNumber: 17
              }, this) : pickedIndices.map((tokenIdx, slotIdx) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                "button",
                {
                  type: "button",
                  className: "lr-token-chip placed",
                  onClick: () => handleRemoveToken(slotIdx),
                  disabled: quoteVerdict !== null,
                  children: currentQuote.tokens[tokenIdx]
                },
                `slot-${tokenIdx}-${slotIdx}`,
                false,
                {
                  fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                  lineNumber: 1272,
                  columnNumber: 19
                },
                this
              ))
            },
            void 0,
            false,
            {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1263,
              columnNumber: 13
            },
            this
          ),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quote-bank", dir: "ltr", lang: roomId === "jp" ? "ja" : "en", children: bankOrder.map((tokenIdx) => {
            const used = pickedIndices.includes(tokenIdx);
            return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: `lr-token-chip ${used ? "used" : ""}`,
                onClick: () => handlePickToken(tokenIdx),
                disabled: used || quoteVerdict !== null,
                children: currentQuote.tokens[tokenIdx]
              },
              `bank-${tokenIdx}`,
              false,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1290,
                columnNumber: 19
              },
              this
            );
          }) }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1286,
            columnNumber: 13
          }, this),
          quoteVerdict === null ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quote-actions", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-quiz-secondary",
                onClick: () => setPickedIndices([]),
                disabled: pickedIndices.length === 0,
                children: "مسح الاختيار"
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1305,
                columnNumber: 17
              },
              this
            ),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-quiz-next",
                style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` },
                onClick: handleCheckQuote,
                disabled: pickedIndices.length !== currentQuote.tokens.length,
                children: "تحقق من الجملة"
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1313,
                columnNumber: 17
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1304,
            columnNumber: 15
          }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-feedback", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: `lr-quote-answer-box ${quoteVerdict}`, dir: "ltr", children: currentQuote.speakText }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1325,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-explain", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(CircleQuestionMark, { size: 15, style: { flexShrink: 0 } }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1329,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: currentQuote.tipAr }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1330,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1328,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-quiz-next",
                style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` },
                onClick: handleNextQuote,
                children: quoteIdx + 1 < quoteRounds.length ? "الجملة التالية" : "عرض النتيجة النهائية"
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1332,
                columnNumber: 17
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1324,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
          lineNumber: 1221,
          columnNumber: 11
        }, this),
        activeMode === "vocab_duel" && !finished && currentDuel && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-body", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-hud-bar", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-hud-pill", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
              "الجولة ",
              duelIdx + 1,
              " من ",
              duelQuestions.length
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1350,
              columnNumber: 17
            }, this) }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1349,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-hud-pill", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Trophy, { size: 14, style: { color } }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1353,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                score,
                " نقطة"
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1354,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1352,
              columnNumber: 15
            }, this),
            streak >= 2 && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-hud-pill streak", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Flame, { size: 14 }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1358,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                "x",
                streak
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1359,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1357,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1348,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-prompt", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-prompt-chip", children: currentDuel.category }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1365,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { children: currentDuel.prompt }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1366,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-quiz-target",
                onClick: () => speak(currentDuel.speakText, lang),
                title: "استمع للنطق",
                children: [
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: currentDuel.target }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1373,
                    columnNumber: 17
                  }, this),
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 15 }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1374,
                    columnNumber: 17
                  }, this)
                ]
              },
              void 0,
              true,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1367,
                columnNumber: 15
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1364,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-options", children: currentDuel.options.map((opt, i) => {
            let stateCls = "";
            if (duelSelected !== null) {
              if (i === currentDuel.correctIdx) stateCls = "correct";
              else if (i === duelSelected) stateCls = "wrong";
            }
            return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: `lr-quiz-option ${stateCls}`,
                onClick: () => handleDuelSelect(i),
                disabled: duelSelected !== null,
                children: [
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: opt }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1393,
                    columnNumber: 21
                  }, this),
                  duelSelected !== null && i === currentDuel.correctIdx && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(CircleCheck, { size: 16, className: "lr-opt-icon" }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                    lineNumber: 1395,
                    columnNumber: 23
                  }, this)
                ]
              },
              `${currentDuel.id}-${i}`,
              true,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1386,
                columnNumber: 19
              },
              this
            );
          }) }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1378,
            columnNumber: 13
          }, this),
          duelSelected !== null && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-feedback", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-quiz-explain", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(CircleQuestionMark, { size: 15, style: { flexShrink: 0 } }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1405,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: currentDuel.explanation }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1406,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
              lineNumber: 1404,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "lr-quiz-next",
                style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` },
                onClick: handleNextDuel,
                children: duelIdx + 1 < duelQuestions.length ? "الجولة التالية" : "عرض النتيجة النهائية"
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
                lineNumber: 1408,
                columnNumber: 17
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
            lineNumber: 1403,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
          lineNumber: 1347,
          columnNumber: 11
        }, this)
      ]
    },
    void 0,
    true,
    {
      fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
      lineNumber: 971,
      columnNumber: 7
    },
    this
  ) }, void 0, false, {
    fileName: "/app/applet/src/components/rooms/LanguageQuizModal.tsx",
    lineNumber: 970,
    columnNumber: 5
  }, this);
  if (typeof document === "undefined") return null;
  return reactDomExports.createPortal(modalNode, document.body);
}
var createSsrRpc = (functionId) => {
  const url = "/_serverFn/" + functionId;
  const serverFnMeta = { id: functionId };
  const fn = async (...args) => {
    return (await getServerFnById(functionId))(...args);
  };
  return Object.assign(fn, {
    url,
    serverFnMeta,
    [TSS_SERVER_FUNCTION]: true
  });
};
const generateLanguageContent = createServerFn({
  method: "POST"
}).inputValidator((input) => {
  const i = input;
  const lang = i.lang === "jp" || i.lang === "en" || i.lang === "ar" ? i.lang : "en";
  const kind = ["word", "sentence", "grammar", "example"].includes(i.kind || "") ? i.kind : "word";
  const level = ["beginner", "intermediate", "advanced"].includes(i.level || "") ? i.level : "beginner";
  const count = Math.min(Math.max(Number(i.count) || 6, 1), 10);
  return {
    lang,
    kind,
    level,
    count
  };
}).handler(createSsrRpc("47d5161827df19d2e7e7945d3f873c219ada3fa8c273fc327eaa70d533be911c"));
const askLanguageCoach = createServerFn({
  method: "POST"
}).inputValidator((input) => {
  const i = input || {};
  const lang = i.lang === "jp" || i.lang === "en" || i.lang === "ar" ? i.lang : "jp";
  const question = typeof i.question === "string" ? i.question.trim().slice(0, 300) : "";
  if (!question) {
    throw new Error("question required");
  }
  return {
    lang,
    question
  };
}).handler(createSsrRpc("37f53b39e0e15ee603aed52e3d6ecde9f20283ac2cb45f6ad01b8511f324bdfe"));
const HIRAGANA_ITEMS = [
  ["あ", "a"],
  ["い", "i"],
  ["う", "u"],
  ["え", "e"],
  ["お", "o"],
  ["か", "ka"],
  ["き", "ki"],
  ["く", "ku"],
  ["け", "ke"],
  ["こ", "ko"],
  ["さ", "sa"],
  ["し", "shi", "شاذة"],
  ["す", "su"],
  ["せ", "se"],
  ["そ", "so"],
  ["た", "ta"],
  ["ち", "chi", "شاذة"],
  ["つ", "tsu", "شاذة"],
  ["て", "te"],
  ["と", "to"],
  ["な", "na"],
  ["に", "ni"],
  ["ぬ", "nu"],
  ["ね", "ne"],
  ["の", "no"],
  ["は", "ha"],
  ["ひ", "hi"],
  ["ふ", "fu", "شاذة"],
  ["へ", "he"],
  ["ほ", "ho"],
  ["ま", "ma"],
  ["み", "mi"],
  ["む", "mu"],
  ["め", "me"],
  ["も", "mo"],
  ["や", "ya"],
  ["ゆ", "yu"],
  ["よ", "yo"],
  ["ら", "ra"],
  ["り", "ri"],
  ["る", "ru"],
  ["れ", "re"],
  ["ろ", "ro"],
  ["わ", "wa"],
  ["を", "wo / o", "أداة"],
  ["ん", "n", "ساكن"]
].map(([ch, romaji, badge], idx) => ({
  id: `jp:h:${idx}`,
  ch,
  romaji,
  speakText: ch,
  badge
}));
const KATAKANA_ITEMS = [
  ["ア", "a", "あ"],
  ["イ", "i", "い"],
  ["ウ", "u", "う"],
  ["エ", "e", "え"],
  ["オ", "o", "お"],
  ["カ", "ka", "か"],
  ["キ", "ki", "き"],
  ["ク", "ku", "く"],
  ["ケ", "ke", "け"],
  ["コ", "ko", "こ"],
  ["サ", "sa", "さ"],
  ["シ", "shi", "し"],
  ["ス", "su", "す"],
  ["セ", "se", "せ"],
  ["ソ", "so", "そ"],
  ["タ", "ta", "た"],
  ["チ", "chi", "ち"],
  ["ツ", "tsu", "つ"],
  ["テ", "te", "て"],
  ["ト", "to", "と"],
  ["ナ", "na", "な"],
  ["ニ", "ni", "に"],
  ["ヌ", "nu", "ぬ"],
  ["ネ", "ne", "ね"],
  ["ノ", "no", "の"],
  ["ハ", "ha", "は"],
  ["ヒ", "hi", "ひ"],
  ["フ", "fu", "ふ"],
  ["ヘ", "he", "へ"],
  ["ホ", "ho", "ほ"],
  ["マ", "ma", "ま"],
  ["ミ", "mi", "み"],
  ["ム", "mu", "む"],
  ["メ", "me", "め"],
  ["モ", "mo", "も"],
  ["ヤ", "ya", "や"],
  ["ユ", "yu", "ゆ"],
  ["ヨ", "yo", "よ"],
  ["ラ", "ra", "ら"],
  ["リ", "ri", "り"],
  ["ル", "ru", "る"],
  ["レ", "re", "れ"],
  ["ロ", "ro", "ろ"],
  ["ワ", "wa", "わ"],
  ["ヲ", "wo", "を"],
  ["ン", "n", "ん"]
].map(([ch, romaji, speakText], idx) => ({
  id: `jp:k:${idx}`,
  ch,
  romaji,
  speakText,
  sub: speakText
}));
const JP_DAKUTEN_ITEMS = [
  ["が", "ga"],
  ["ぎ", "gi"],
  ["ぐ", "gu"],
  ["げ", "ge"],
  ["ご", "go"],
  ["ざ", "za"],
  ["じ", "ji"],
  ["ず", "zu"],
  ["ぜ", "ze"],
  ["ぞ", "zo"],
  ["だ", "da"],
  ["ぢ", "ji"],
  ["づ", "zu"],
  ["で", "de"],
  ["ど", "do"],
  ["ば", "ba"],
  ["び", "bi"],
  ["ぶ", "bu"],
  ["べ", "be"],
  ["ぼ", "bo"],
  ["ぱ", "pa"],
  ["ぴ", "pi"],
  ["ぷ", "pu"],
  ["ぺ", "pe"],
  ["ぽ", "po"],
  ["きゃ", "kya"],
  ["きゅ", "kyu"],
  ["きょ", "kyo"],
  ["しゃ", "sha"],
  ["しゅ", "shu"],
  ["しょ", "sho"],
  ["ちゃ", "cha"],
  ["ちゅ", "chu"],
  ["ちょ", "cho"],
  ["にゃ", "nya"],
  ["りょ", "ryo"]
].map(([ch, romaji], idx) => ({
  id: `jp:d:${idx}`,
  ch,
  romaji,
  speakText: ch,
  badge: idx >= 25 ? "مركّب" : void 0
}));
const JP_NUMBER_ITEMS = [
  ["一", "ichi", "いち", "1"],
  ["二", "ni", "に", "2"],
  ["三", "san", "さん", "3"],
  ["四", "yon / shi", "よん", "4"],
  ["五", "go", "ご", "5"],
  ["六", "roku", "ろく", "6"],
  ["七", "nana / shichi", "なな", "7"],
  ["八", "hachi", "はち", "8"],
  ["九", "kyuu", "きゅう", "9"],
  ["十", "juu", "じゅう", "10"],
  ["百", "hyaku", "ひゃく", "100"],
  ["千", "sen", "せん", "1000"]
].map(([ch, romaji, speakText, badge], idx) => ({
  id: `jp:n:${idx}`,
  ch,
  romaji,
  speakText,
  sub: speakText,
  badge
}));
const EN_ALPHABET_ITEMS = [
  ["A", "/eɪ/", "Apple", "Apple · تفاحة"],
  ["B", "/biː/", "Book", "Book · كتاب"],
  ["C", "/siː/", "Cat", "Cat · قط"],
  ["D", "/diː/", "Door", "Door · باب"],
  ["E", "/iː/", "Eye", "Eye · عين"],
  ["F", "/ef/", "Fire", "Fire · نار"],
  ["G", "/dʒiː/", "Game", "Game · لعبة"],
  ["H", "/eɪtʃ/", "Hero", "Hero · بطل"],
  ["I", "/aɪ/", "Idea", "Idea · فكرة"],
  ["J", "/dʒeɪ/", "Jump", "Jump · قفز"],
  ["K", "/keɪ/", "Key", "Key · مفتاح"],
  ["L", "/el/", "Light", "Light · ضوء"],
  ["M", "/em/", "Moon", "Moon · قمر"],
  ["N", "/en/", "Name", "Name · اسم"],
  ["O", "/oʊ/", "Open", "Open · مفتوح"],
  ["P", "/piː/", "Pen", "Pen · قلم"],
  ["Q", "/kjuː/", "Queen", "Queen · ملكة"],
  ["R", "/ɑːr/", "Rain", "Rain · مطر"],
  ["S", "/es/", "Star", "Star · نجم"],
  ["T", "/tiː/", "Time", "Time · وقت"],
  ["U", "/juː/", "Use", "Use · يستخدم"],
  ["V", "/viː/", "Voice", "Voice · صوت"],
  ["W", "/ˈdʌb.əl.juː/", "World", "World · عالم"],
  ["X", "/eks/", "Box", "Box · صندوق"],
  ["Y", "/waɪ/", "Year", "Year · سنة"],
  ["Z", "/ziː/", "Zero", "Zero · صفر"]
].map(([ch, romaji, speakWord, sub], idx) => ({
  id: `en:a:${idx}`,
  ch,
  romaji,
  speakText: `${ch}. ${speakWord}`,
  sub
}));
const EN_PHONICS_ITEMS = [
  ["sh", "/ʃ/", "Shadow", "Shadow · ظل"],
  ["ch", "/tʃ/", "Chapter", "Chapter · فصل"],
  ["th", "/θ/", "Think", "Think · يفكّر"],
  ["th", "/ð/", "This", "This · هذا"],
  ["ph", "/f/", "Phone", "Phone · هاتف"],
  ["wh", "/w/", "Where", "Where · أين"],
  ["ee", "/iː/", "Sleep", "Sleep · ينام"],
  ["oo", "/uː/", "Moon", "Moon · قمر"],
  ["ai", "/eɪ/", "Rain", "Rain · مطر"],
  ["tion", "/ʃən/", "Action", "Action · حركة"],
  ["ing", "/ɪŋ/", "Reading", "Reading · قراءة"],
  ["kn", "/n/", "Knight", "Knight · فارس"]
].map(([ch, romaji, speakWord, sub], idx) => ({
  id: `en:p:${idx}`,
  ch,
  romaji,
  speakText: speakWord,
  sub
}));
const EN_NUMBER_ITEMS = [
  ["1", "One", "One", "أول"],
  ["2", "Two", "Two", "اثنان"],
  ["3", "Three", "Three", "ثلاثة"],
  ["4", "Four", "Four", "أربعة"],
  ["5", "Five", "Five", "خمسة"],
  ["10", "Ten", "Ten", "عشرة"],
  ["20", "Twenty", "Twenty", "عشرون"],
  ["50", "Fifty", "Fifty", "خمسون"],
  ["100", "Hundred", "One hundred", "مئة"],
  ["1st", "First", "First", "الأول"],
  ["2nd", "Second", "Second", "الثاني"],
  ["3rd", "Third", "Third", "الثالث"]
].map(([ch, romaji, speakText, sub], idx) => ({
  id: `en:n:${idx}`,
  ch,
  romaji,
  speakText,
  sub
}));
const AR_LETTER_ITEMS = [
  ["ا", "ألف", "ا ـا"],
  ["ب", "باء", "بـ ـبـ ـب"],
  ["ت", "تاء", "تـ ـتـ ـت"],
  ["ث", "ثاء", "ثـ ـثـ ـث"],
  ["ج", "جيم", "جـ ـجـ ـج"],
  ["ح", "حاء", "حـ ـحـ ـح"],
  ["خ", "خاء", "خـ ـخـ ـخ"],
  ["د", "دال", "د ـد"],
  ["ذ", "ذال", "ذ ـذ"],
  ["ر", "راء", "ر ـر"],
  ["ز", "زاي", "ز ـز"],
  ["س", "سين", "سـ ـسـ ـس"],
  ["ش", "شين", "شـ ـشـ ـش"],
  ["ص", "صاد", "صـ ـصـ ـص"],
  ["ض", "ضاد", "ضـ ـضـ ـض"],
  ["ط", "طاء", "طـ ـطـ ـط"],
  ["ظ", "ظاء", "ظـ ـظـ ـظ"],
  ["ع", "عين", "عـ ـعـ ـع"],
  ["غ", "غين", "غـ ـغـ ـغ"],
  ["ف", "فاء", "فـ ـفـ ـف"],
  ["ق", "قاف", "قـ ـقـ ـق"],
  ["ك", "كاف", "كـ ـكـ ـك"],
  ["ل", "لام", "لـ ـلـ ـل"],
  ["م", "ميم", "مـ ـمـ ـم"],
  ["ن", "نون", "نـ ـنـ ـن"],
  ["ه", "هاء", "هـ ـهـ ـه"],
  ["و", "واو", "و ـو"],
  ["ي", "ياء", "يـ ـيـ ـي"]
].map(([ch, romaji, sub], idx) => ({
  id: `ar:l:${idx}`,
  ch,
  romaji,
  speakText: romaji,
  sub
}));
const AR_TASHKEEL_ITEMS = [
  ["بَ", "فتحة (ا قصيرة)", "بَيت", "مثال: بَيت"],
  ["بُ", "ضمة (و قصيرة)", "بُستان", "مثال: بُستان"],
  ["بِ", "كسرة (ي قصيرة)", "بِنت", "مثال: بِنت"],
  ["بْ", "سكون (وقف)", "مَكتَبْ", "مثال: مَكتَبْ"],
  ["باً", "تنوين فتح", "كِتاباً", "مثال: كِتاباً"],
  ["بٌ", "تنوين ضم", "كِتابٌ", "مثال: كِتابٌ"],
  ["بٍ", "تنوين كسر", "كِتابٍ", "مثال: كِتابٍ"],
  ["بّ", "شدّة (تضعيف)", "رَبّي", "مثال: رَبّي"],
  ["با", "مدّ بالألف", "بَاب", "مثال: بَاب"],
  ["بو", "مدّ بالواو", "نُور", "مثال: نُور"],
  ["بي", "مدّ بالياء", "كَبِير", "مثال: كَبِير"],
  ["آ", "ألف ممدودة", "آمال", "مثال: آمال"]
].map(([ch, romaji, speakText, sub], idx) => ({
  id: `ar:t:${idx}`,
  ch,
  romaji,
  speakText,
  sub
}));
const AR_NUMBER_ITEMS = [
  ["١", "واحد", "واحد"],
  ["٢", "اثنان", "اثنان"],
  ["٣", "ثلاثة", "ثلاثة"],
  ["٤", "أربعة", "أربعة"],
  ["٥", "خمسة", "خمسة"],
  ["٦", "ستة", "ستة"],
  ["٧", "سبعة", "سبعة"],
  ["٨", "ثمانية", "ثمانية"],
  ["٩", "تسعة", "تسعة"],
  ["١٠", "عشرة", "عشرة"],
  ["١٠٠", "مئة", "مئة"],
  ["١٠٠٠", "ألف", "ألف"]
].map(([ch, romaji, speakText], idx) => ({
  id: `ar:n:${idx}`,
  ch,
  romaji,
  speakText
}));
const LANGUAGE_CURRICULA = {
  jp: {
    lang: "ja-JP",
    standardLabel: "منهج JLPT N5 التأسيسي",
    scriptGroups: [
      {
        id: "hiragana",
        label: "هيراغانا (46)",
        subtitle: "النظام الأساسي لكتابة الكلمات اليابانية والأدوات النحوية — اضغط للاستماع والتثبيت",
        items: HIRAGANA_ITEMS
      },
      {
        id: "katakana",
        label: "كاتاكانا (46)",
        subtitle: "نظام مستقل لكتابة الأسماء الأجنبية والمؤثرات الصوتية في المانغا والأنمي",
        items: KATAKANA_ITEMS
      },
      {
        id: "dakuten",
        label: "المعدّلة والمركّبة",
        subtitle: "علامات التنقيط (゛/ ゜) والأصوات المركّبة الشائعة مثل kya و sha",
        items: JP_DAKUTEN_ITEMS
      },
      {
        id: "numbers",
        label: "الأرقام (١-١٠٠٠)",
        subtitle: "الأرقام الأساسية بالكانجي والهيراغانا مع النطق القياسي",
        items: JP_NUMBER_ITEMS
      }
    ],
    sentenceGroups: [
      {
        id: "greetings",
        label: "التعارف والتحيات",
        subtitle: "جمل الترحيب والشكر الأساسية في اليابان",
        items: [
          { id: "jp:s:1", native: "おはようございます", translit: "Ohayou gozaimasu", meaning: "صباح الخير (صيغة مهذبة)" },
          { id: "jp:s:2", native: "こんにちは", translit: "Konnichiwa", meaning: "مرحباً / نهارك سعيد" },
          { id: "jp:s:3", native: "こんばんは", translit: "Konbanwa", meaning: "مساء الخير" },
          { id: "jp:s:4", native: "はじめまして", translit: "Hajimemashite", meaning: "تشرّفت بلقائك (عند أول تعارف)" },
          { id: "jp:s:5", native: "ありがとうございます", translit: "Arigatou gozaimasu", meaning: "شكراً جزيلاً" },
          { id: "jp:s:6", native: "すみません", translit: "Sumimasen", meaning: "عذراً / لو سمحت" }
        ]
      },
      {
        id: "daily",
        label: "اليومية والأنمي",
        subtitle: "تعبيرات واقعية متكررة في الحياة اليومية والأنمي",
        items: [
          { id: "jp:s:7", native: "私は学生です", translit: "Watashi wa gakusei desu", meaning: "أنا طالب" },
          { id: "jp:s:8", native: "アニメが大好きです", translit: "Anime ga daisuki desu", meaning: "أحب الأنمي كثيراً" },
          { id: "jp:s:9", native: "ただいま", translit: "Tadaima", meaning: "لقد عدت إلى المنزل" },
          { id: "jp:s:10", native: "いただきます", translit: "Itadakimasu", meaning: "شكراً على الطعام (قبل الأكل)" },
          { id: "jp:s:11", native: "がんばってください", translit: "Ganbatte kudasai", meaning: "ابذل قصارى جهدك / بالتوفيق" },
          { id: "jp:s:12", native: "また明日", translit: "Mata ashita", meaning: "أراك غداً" }
        ]
      },
      {
        id: "questions",
        label: "الاستفهام والطلبات",
        subtitle: "أسئلة N5 الضرورية لفهم الكلام وطلب المساعدة",
        items: [
          { id: "jp:s:13", native: "お元気ですか", translit: "Ogenki desu ka", meaning: "كيف حالك؟" },
          { id: "jp:s:14", native: "これは何ですか", translit: "Kore wa nan desu ka", meaning: "ما هذا؟" },
          { id: "jp:s:15", native: "駅はどこですか", translit: "Eki wa doko desu ka", meaning: "أين محطة القطار؟" },
          { id: "jp:s:16", native: "わかりません", translit: "Wakarimasen", meaning: "لا أفهم" },
          { id: "jp:s:17", native: "もう一度お願いします", translit: "Mou ichido onegaishimasu", meaning: "مرة أخرى من فضلك" }
        ]
      }
    ],
    dialogues: [
      { who: "أ", native: "お名前は何ですか？", meaning: "ما اسمك؟" },
      { who: "ب", native: "私はアキラです。", meaning: "أنا أكيرا." },
      { who: "أ", native: "よろしくお願いします。", meaning: "تشرفت بمعرفتك." },
      { who: "ب", native: "こちらこそ。", meaning: "وأنا كذلك." }
    ],
    grammarGroups: [
      {
        id: "particles",
        label: "الجسيمات (は/が/を/に/で)",
        subtitle: "العمود الفقري لبناء الجملة اليابانية الصحيحة",
        items: [
          {
            id: "jp:g:1",
            title: "は (wa) — جسيم الموضوع",
            explain: "يحدد الموضوع الذي تتحدث عنه الجملة. يُكتب ها (は) ويُنطق دائماً (wa).",
            example: "私は学生です",
            translit: "Watashi wa gakusei desu",
            meaning: "أنا طالب"
          },
          {
            id: "jp:g:2",
            title: "が (ga) — جسيم الفاعل والتركيز",
            explain: "يحدد الفاعل أو الشيء المحبوب والمطلوب مع أفعال وأوصاف مثل すき (يحب) و ある (يوجد).",
            example: "日本語が好きです",
            translit: "Nihongo ga suki desu",
            meaning: "أحب اللغة اليابانية"
          },
          {
            id: "jp:g:3",
            title: "を (o) — جسيم المفعول به",
            explain: "يربط الفعل بالمفعول به المباشر الذي يقع عليه الحدث.",
            example: "漫画を読みます",
            translit: "Manga o yomimasu",
            meaning: "أقرأ المانغا"
          },
          {
            id: "jp:g:4",
            title: "に (ni) — الوجهة والزمن المحدد",
            explain: "يُستخدم لتحديد اتجاه الوصول أو الوقت المحدد (ساعة/يوم) أو مكان الوجود.",
            example: "七時に起きます",
            translit: "Shichi-ji ni okimasu",
            meaning: "أستيقظ في الساعة السابعة"
          },
          {
            id: "jp:g:5",
            title: "で (de) — مكان الحدث والوسيلة",
            explain: "يحدد المكان الذي يقع فيه الفعل أو الأداة/الوسيلة المستخدمة.",
            example: "図書館で勉強します",
            translit: "Toshokan de benkyou shimasu",
            meaning: "أدرس في المكتبة"
          },
          {
            id: "jp:g:6",
            title: "の (no) و か (ka) — الملكية والاستفهام",
            explain: "の تربط بين اسمين للملكية، بينما تأتي か في آخر الجملة لتحويلها إلى سؤال.",
            example: "これは私の本ですか",
            translit: "Kore wa watashi no hon desu ka",
            meaning: "هل هذا كتابي؟"
          }
        ]
      },
      {
        id: "pronouns",
        label: "الضمائر والإشارة",
        subtitle: "ضمائر الأشخاص وأسماء الإشارة للمكان والشيء",
        items: [
          {
            id: "jp:g:7",
            title: "الضمائر الشخصية الأساسية",
            explain: "私 (watashi = أنا)، あなた (anata = أنت)، 彼 (kare = هو)، 彼女 (kanojo = هي).",
            example: "彼は友達です",
            translit: "Kare wa tomodachi desu",
            meaning: "هو صديقي"
          },
          {
            id: "jp:g:8",
            title: "أسماء الإشارة: これ / それ / あれ",
            explain: "これ للقريب من المتكلم، それ للقريب من المستمع، あれ للبعيد عن كليهما.",
            example: "それは新しい漫画です",
            translit: "Sore wa atarashii manga desu",
            meaning: "تلك مانغا جديدة"
          },
          {
            id: "jp:g:9",
            title: "المكان: ここ / そこ / あそこ",
            explain: "تُستخدم للإشارة إلى المكان (هنا، هناك، هناك بعيداً).",
            example: "ここは静かです",
            translit: "Koko wa shizuka desu",
            meaning: "المكان هنا هادئ"
          }
        ]
      },
      {
        id: "verbs",
        label: "الأفعال والأزمنة",
        subtitle: "تصريفات الحاضر والماضي والنفي بصيغة الاحترام",
        items: [
          {
            id: "jp:g:10",
            title: "الحاضر والمستقبل المهذب (～ます)",
            explain: "تُستخدم صيغة -masu للأحداث المعتادة أو المستقبلية بأسلوب مهذب.",
            example: "毎日日本語を話します",
            translit: "Mainichi nihongo o hanashimasu",
            meaning: "أتحدث اليابانية كل يوم"
          },
          {
            id: "jp:g:11",
            title: "النفي المهذب (～ません)",
            explain: "لتحويل الفعل المهذب إلى النفي نستبدل ます بـ ません.",
            example: "今日は行きません",
            translit: "Kyou wa ikimasen",
            meaning: "لن أذهب اليوم"
          },
          {
            id: "jp:g:12",
            title: "الماضي المهذب (～ました)",
            explain: "للتعبير عن فعل حدث وانتهى في الماضي نستبدل ます بـ ました.",
            example: "昨日アニメを見ました",
            translit: "Kinou anime o mimashita",
            meaning: "شاهدت الأنمي بالأمس"
          }
        ]
      }
    ]
  },
  en: {
    lang: "en-US",
    standardLabel: "منهج CEFR A1-A2 التأسيسي",
    scriptGroups: [
      {
        id: "alphabet",
        label: "الأبجدية (26)",
        subtitle: "الحروف الإنجليزية كاملة مع الرمز الصوتي وكلمة مثال — اضغط للاستماع",
        items: EN_ALPHABET_ITEMS
      },
      {
        id: "phonics",
        label: "الصوتيات المركّبة",
        subtitle: "التركيبات الصوتية التي يتغيّر نطقها عند اجتماع حرفين أو أكثر",
        items: EN_PHONICS_ITEMS
      },
      {
        id: "numbers",
        label: "الأرقام والترتيب",
        subtitle: "الأعداد الأساسية والأعداد الترتيبية المستخدمة في التاريخ والوقت",
        items: EN_NUMBER_ITEMS
      }
    ],
    sentenceGroups: [
      {
        id: "greetings",
        label: "التعارف والتحيات",
        subtitle: "عبارات البدء والترحيب اليومية",
        items: [
          { id: "en:s:1", native: "Nice to meet you.", meaning: "تشرّفت بلقائك." },
          { id: "en:s:2", native: "How are you doing today?", meaning: "كيف حالك اليوم؟" },
          { id: "en:s:3", native: "What is your name?", meaning: "ما اسمك؟" },
          { id: "en:s:4", native: "Where are you from?", meaning: "من أين أنت؟" },
          { id: "en:s:5", native: "Have a wonderful day!", meaning: "أتمنى لك يوماً رائعاً!" }
        ]
      },
      {
        id: "daily",
        label: "المحادثة اليومية",
        subtitle: "عبارات الفهم والطلب والتواصل الواضح",
        items: [
          { id: "en:s:6", native: "Could you repeat that, please?", meaning: "هل يمكنك الإعادة من فضلك؟" },
          { id: "en:s:7", native: "I don't understand this word.", meaning: "لا أفهم هذه الكلمة." },
          { id: "en:s:8", native: "What time does it start?", meaning: "في أي ساعة يبدأ؟" },
          { id: "en:s:9", native: "I am practicing English every day.", meaning: "أتدرب على الإنجليزية كل يوم." },
          { id: "en:s:10", native: "See you tomorrow morning!", meaning: "أراك صباح الغد!" }
        ]
      },
      {
        id: "anime",
        label: "السفر والأنمي",
        subtitle: "عبارات لمناقشة الأنمي والرحلات مع الأصدقاء",
        items: [
          { id: "en:s:11", native: "What's your favorite anime series?", meaning: "ما هي سلسلة الأنمي المفضلة لديك؟" },
          { id: "en:s:12", native: "The plot twist was incredible!", meaning: "التحول في الحبكة كان مذهلاً!" },
          { id: "en:s:13", native: "I prefer subtitles over dubbing.", meaning: "أفضّل الترجمة النصية على الدبلجة." },
          { id: "en:s:14", native: "Let's read the new chapter together.", meaning: "لنقرأ الفصل الجديد معاً." },
          { id: "en:s:15", native: "Excuse me, how do I get to the station?", meaning: "عذراً، كيف أصل إلى المحطة؟" }
        ]
      }
    ],
    dialogues: [
      { who: "A", native: "Hey! Did you watch the new episode?", meaning: "هل شاهدت الحلقة الجديدة؟" },
      { who: "B", native: "Yes! The animation was breathtaking.", meaning: "نعم! التحريك كان مذهلاً." },
      { who: "A", native: "I can't wait for next week!", meaning: "لا أطيق الانتظار للأسبوع القادم!" },
      { who: "B", native: "Me neither. Let's share our theories.", meaning: "ولا أنا. لنشارك نظرياتنا." }
    ],
    grammarGroups: [
      {
        id: "pronouns",
        label: "الضمائر وحروف الجر",
        subtitle: "استخدام الضمائر وأشهر حروف الجر للمكان والزمن",
        items: [
          {
            id: "en:g:1",
            title: "Subject & Object Pronouns — ضمائر الفاعل والمفعول",
            explain: "الفاعل: I, You, He, She, It, We, They. المفعول: me, you, him, her, it, us, them.",
            example: "She told him about the movie.",
            meaning: "أخبرتْهُ عن الفيلم."
          },
          {
            id: "en:g:2",
            title: "Possessive Adjectives — صفات الملكية",
            explain: "تأتي قبل الاسم لتحديد المالك: my, your, his, her, its, our, their.",
            example: "That is my favorite manga volume.",
            meaning: "ذاك هو مجلد المانغا المفضل لدي."
          },
          {
            id: "en:g:3",
            title: "Prepositions: in / on / at — حروف الجر الأساسية",
            explain: "in للشهور والأماكن المغلقة، on للأيام والأسطح، at للساعات والنقاط المحددة.",
            example: "We meet at 7 PM on Friday in the café.",
            meaning: "نلتقي الساعة السابعة مساءً يوم الجمعة في المقهى."
          }
        ]
      },
      {
        id: "tenses",
        label: "الأزمنة الأساسية",
        subtitle: "الحاضر البسيط والمستمر والماضي والمستقبل",
        items: [
          {
            id: "en:g:4",
            title: "Present Simple — المضارع البسيط",
            explain: "للعادات والحقائق. نضيف -s أو -es للفعل مع (He / She / It).",
            example: "He watches anime every evening.",
            meaning: "يشاهد الأنمي كل مساء."
          },
          {
            id: "en:g:5",
            title: "Present Continuous — المضارع المستمر",
            explain: "am / is / are + verb-ing للتعبير عن حدث يقع الآن في هذه اللحظة.",
            example: "I am studying Japanese grammar now.",
            meaning: "أدرس قواعد اليابانية الآن."
          },
          {
            id: "en:g:6",
            title: "Past Simple & Future — الماضي والمستقبل",
            explain: "الماضي بإضافة -ed (أو تصريف شاذ مثل went/saw)، والمستقبل بـ will + المصدر.",
            example: "I finished the book yesterday, and I will start the sequel tomorrow.",
            meaning: "أنهيت الكتاب بالأمس، وسأبدأ الجزء التالي غداً."
          }
        ]
      },
      {
        id: "articles",
        label: "التعريف والمقارنة",
        subtitle: "أدوات التعريف والتنكير وصيغ المقارنة",
        items: [
          {
            id: "en:g:7",
            title: "Articles: a / an / the",
            explain: "a قبل صوت ساكن، an قبل صوت علة (a, e, i, o, u)، و the للشيء المحدد المعروف.",
            example: "I bought an old comic. The art is stunning.",
            meaning: "اشتريتُ قصة مصوّرة قديمة. الرسم مذهل."
          },
          {
            id: "en:g:8",
            title: "Comparatives & Superlatives — المقارنة والتفضيل",
            explain: "للصفات القصيرة نضيف -er / -est، وللطويلة more / most (والشاذه: better / best).",
            example: "This arc is much better than the previous one.",
            meaning: "هذا الآرك أفضل بكثير من السابق."
          }
        ]
      }
    ]
  },
  ar: {
    lang: "ar-SA",
    standardLabel: "التأسيس في اللغة العربية الفصحى",
    scriptGroups: [
      {
        id: "letters",
        label: "الحروف وأشكالها (28)",
        subtitle: "أبجدية العربية الكاملة مع شكل الحرف في أول ووسط وآخر الكلمة",
        items: AR_LETTER_ITEMS
      },
      {
        id: "tashkeel",
        label: "الحركات والتنوين والشّدة",
        subtitle: "الفتحة والضمة والكسرة والسكون والتنوين والمدود بأمثلة ناطقة",
        items: AR_TASHKEEL_ITEMS
      },
      {
        id: "numbers",
        label: "الأرقام العربية",
        subtitle: "الأرقام الأساسية ونطقها الفصيح",
        items: AR_NUMBER_ITEMS
      }
    ],
    sentenceGroups: [
      {
        id: "greetings",
        label: "التحية والترحيب",
        subtitle: "عبارات الترحيب واللباقة في الفصحى",
        items: [
          { id: "ar:s:1", native: "السلام عليكم ورحمة الله وبركاته.", meaning: "التحية الكاملة." },
          { id: "ar:s:2", native: "أهلاً وسهلاً بك في رحاب العربية.", meaning: "ترحيب دافئ." },
          { id: "ar:s:3", native: "تشرّفت بلقائك ومعرفتك.", meaning: "سرور بالتعارف." },
          { id: "ar:s:4", native: "شكراً جزيلاً على حسن تعاونك.", meaning: "امتنان وتقدير." },
          { id: "ar:s:5", native: "إلى اللقاء في موعد قريب.", meaning: "وداع مهذّب." }
        ]
      },
      {
        id: "daily",
        label: "التعابير والحوار",
        subtitle: "تراكيب عملية للتعبير اليومي الواضح",
        items: [
          { id: "ar:s:6", native: "كيف أمضيت يومك اليوم؟", meaning: "سؤال عن الحال واليوم." },
          { id: "ar:s:7", native: "أحبّ قراءة الكتب والمانغا المترجمة.", meaning: "تعبير عن الهواية." },
          { id: "ar:s:8", native: "هل يمكنك توضيح هذه القاعدة من فضلك؟", meaning: "طلب شرح بأدب." },
          { id: "ar:s:9", native: "أحرص على تعلّم مفردات جديدة كل صباح.", meaning: "حديث عن العادة اليومية." }
        ]
      },
      {
        id: "wisdom",
        label: "البلاغة والحكم",
        subtitle: "أمثال وحكم عربية فصيحة تعزّز الثروة اللغوية",
        items: [
          { id: "ar:s:10", native: "العلم نور والجهل ظلام.", meaning: "حكمة في قيمة المعرفة." },
          { id: "ar:s:11", native: "من جدّ وجد، ومن زرع حصد.", meaning: "مثل في أثر الاجتهاد." },
          { id: "ar:s:12", native: "خير الكلام ما قلّ ودلّ.", meaning: "مبدأ البلاغة والإيجاز." },
          { id: "ar:s:13", native: "اللغة العربية بحر واسع الدُّرَر.", meaning: "تشبيه في جمال العربية." }
        ]
      }
    ],
    dialogues: [
      { who: "أ", native: "ما أكثر ما يعجبك في القصص المصوّرة؟", meaning: "سؤال عن الاهتمام." },
      { who: "ب", native: "تجذبني الحبكة المتماسكة وتطور الشخصيات.", meaning: "إجابة مركّزة." },
      { who: "أ", native: "هل تفضّل القراءة بالفصحى أم باليابانية؟", meaning: "متابعة الحوار." },
      { who: "ب", native: "أستمتع بالفصحى السليمة وأتدرّب على اليابانية أيضاً.", meaning: "ختام متوازن." }
    ],
    grammarGroups: [
      {
        id: "pronouns",
        label: "الضمائر وحروف الجر",
        subtitle: "ضمائر الرفع المنفصلة وحروف الجر الأساسية",
        items: [
          {
            id: "ar:g:1",
            title: "ضمائر المتكلم والمخاطب والغائب",
            explain: "المتكلم: أنا، نحن. المخاطب: أنتَ، أنتِ، أنتما، أنتم، أنتنّ. الغائب: هو، هي، هما، هم، هنّ.",
            example: "نحنُ نتعلّمُ اللغةَ العربيةَ بشغفٍ.",
            meaning: "ضمير رفع منفصل للمتكلمين بصيغة الجمع."
          },
          {
            id: "ar:g:2",
            title: "حروف الجر وعملها",
            explain: "تجرّ الاسم الذي يليها بالكسرة غالباً: مِن، إلى، عن، على، في، الباء، الكاف، اللام.",
            example: "سافرَ الطالبُ إلى المدينةِ في الصباحِ.",
            meaning: "المدينةِ و الصباحِ اسمان مجروران بحرف الجر."
          }
        ]
      },
      {
        id: "nominal",
        label: "الجملة الاسمية والنواسخ",
        subtitle: "أركان الجملة الاسمية وتأثير كان وإنّ عليها",
        items: [
          {
            id: "ar:g:3",
            title: "المبتدأ والخبر",
            explain: "الجملة الاسمية تبدأ باسم مرفوع (المبتدأ) ويتمّم المعنى اسم مرفوع (الخبر).",
            example: "الطالبُ مجتهدٌ في دروسِهِ.",
            meaning: "الطالبُ: مبتدأ مرفوع، مجتهدٌ: خبر مرفوع."
          },
          {
            id: "ar:g:4",
            title: "كان وأخواتها",
            explain: "أفعال ناسخة تدخل على الجملة الاسمية فترفع المبتدأ ويُسمى اسمها، وتنصب الخبر ويُسمى خبرها.",
            example: "كان الجوُّ لطيفاً طوالَ اليومِ.",
            meaning: "الجوُّ: اسم كان مرفوع، لطيفاً: خبر كان منصوب."
          },
          {
            id: "ar:g:5",
            title: "إنّ وأخواتها",
            explain: "حروف ناسخة تنصب المبتدأ ويُسمى اسمها، وترفع الخبر ويُسمى خبرها.",
            example: "إنّ الصبرَ مفتاحُ الفرجِ.",
            meaning: "الصبرَ: اسم إنّ منصوب، مفتاحُ: خبر إنّ مرفوع."
          }
        ]
      },
      {
        id: "verbal",
        label: "الجملة الفعلية والأزمنة",
        subtitle: "الماضي والمضارع والأمر وأركان الجملة الفعلية",
        items: [
          {
            id: "ar:g:6",
            title: "الفعل الماضي والمضارع والأمر",
            explain: "الماضي يدل على حدث انتهى، والمضارع على حدث مستمر، والأمر على طلب تنفيذ فعل.",
            example: "قرأَ أحمدُ القصةَ ثم يكتبُ ملخصاً.",
            meaning: "قرأَ: فعل ماضٍ، يكتبُ: فعل مضارع مرفوع."
          },
          {
            id: "ar:g:7",
            title: "الفاعل والمفعول به",
            explain: "الفاعل هو من قام بالفعل ويكون مرفوعاً، والمفعول به من وقع عليه الفعل ويكون منصوباً.",
            example: "رسمَ الفنانُ لوحةً بديعةً.",
            meaning: "الفنانُ: فاعل مرفوع بالضمة، لوحةً: مفعول به منصوب."
          }
        ]
      }
    ]
  }
};
function getRoomCurriculumTotals(roomId) {
  const c = LANGUAGE_CURRICULA[roomId];
  const primaryScriptIds = c.scriptGroups[0]?.items.map((item) => item.id) ?? [];
  const secondaryScriptIds = c.scriptGroups.slice(1).flatMap((group) => group.items.map((item) => item.id));
  const sentenceIds = c.sentenceGroups.flatMap((group) => group.items.map((item) => item.id));
  const grammarIds = c.grammarGroups.flatMap((group) => group.items.map((item) => item.id));
  return {
    primaryScriptIds,
    secondaryScriptIds,
    sentenceIds,
    grammarIds
  };
}
const PROGRESS_KEY_PREFIX = "otaka:learn:progress:";
function emptyState() {
  return { practicedIds: [], updatedAt: 0 };
}
function loadRoomProgress(roomId) {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(`${PROGRESS_KEY_PREFIX}${roomId}`);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    const practicedIds = Array.isArray(parsed.practicedIds) ? parsed.practicedIds.filter((x) => typeof x === "string") : [];
    return {
      practicedIds: Array.from(new Set(practicedIds)),
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0
    };
  } catch {
    return emptyState();
  }
}
function saveRoomProgress(roomId, state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${PROGRESS_KEY_PREFIX}${roomId}`, JSON.stringify(state));
  } catch {
  }
}
function markItemPracticed(current, itemId) {
  if (!itemId || current.practicedIds.includes(itemId)) return current;
  return {
    practicedIds: [...current.practicedIds, itemId],
    updatedAt: Date.now()
  };
}
function clearRoomProgress(roomId) {
  const next = emptyState();
  saveRoomProgress(roomId, next);
  return next;
}
function loadRoomQuizScores(roomId) {
  if (typeof window === "undefined" || roomId === "ar") {
    return { kana_dash: 0, quote_builder: 0, vocab_duel: 0 };
  }
  const read = (mode) => {
    try {
      const val = Number(window.localStorage.getItem(`ogd:lang:game:best:${roomId}:${mode}`) || "0");
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  };
  return {
    kana_dash: read("kana_dash"),
    quote_builder: read("quote_builder"),
    vocab_duel: read("vocab_duel")
  };
}
function clampPct(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}
function ratioPct(done, total) {
  if (total <= 0) return 0;
  return clampPct(done / total * 100);
}
function countMatched(practiced, ids) {
  let hits = 0;
  for (const id of ids) {
    if (practiced.has(id)) hits += 1;
  }
  return hits;
}
const AXIS_LABELS = {
  jp: {
    primary: "الهيراغانا (N5)",
    secondary: "الكاتاكانا والأرقام",
    sentences: "الجمل والمحادثة",
    grammar: "القواعد والجسيمات",
    games: "تحديات الألعاب"
  },
  en: {
    primary: "الأبجدية الأساسية",
    secondary: "الصوتيات والأرقام",
    sentences: "المفردات والجمل",
    grammar: "الضمائر والأزمنة",
    games: "تحديات الألعاب"
  },
  ar: {
    primary: "الحروف وأشكالها",
    secondary: "الحركات والأرقام",
    sentences: "التعابير والحوار",
    grammar: "النحو والضمائر",
    games: "التطبيق والتكرار"
  }
};
function levelTitleFromPercent(roomId, pct) {
  if (roomId === "jp") {
    if (pct >= 80) return "مستعد لاختبار JLPT N5";
    if (pct >= 50) return "متوسط تمهيدي · N5";
    if (pct >= 20) return "مبتدئ نشط · N5";
    return "بداية المسار · N5";
  }
  if (roomId === "en") {
    if (pct >= 80) return "مستوى CEFR A2 متمكن";
    if (pct >= 50) return "مستوى CEFR A1-A2";
    if (pct >= 20) return "مبتدئ نشط · A1";
    return "بداية المسار · A1";
  }
  if (pct >= 80) return "متمكن في الأساسيات";
  if (pct >= 50) return "تقدّم جيد في الفصحى";
  if (pct >= 20) return "مبتدئ نشط";
  return "بداية التأسيس";
}
function computeMasterySummary(roomId, progress, totals, quizScores) {
  const practiced = new Set(progress.practicedIds);
  const labels = AXIS_LABELS[roomId];
  const primaryDone = countMatched(practiced, totals.primaryScriptIds);
  const secondaryDone = countMatched(practiced, totals.secondaryScriptIds);
  const sentencesDone = countMatched(practiced, totals.sentenceIds);
  const grammarDone = countMatched(practiced, totals.grammarIds);
  const primaryPct = ratioPct(primaryDone, totals.primaryScriptIds.length);
  const secondaryPct = ratioPct(secondaryDone, totals.secondaryScriptIds.length);
  const sentencesPct = ratioPct(sentencesDone, totals.sentenceIds.length);
  const grammarPct = ratioPct(grammarDone, totals.grammarIds.length);
  const quizBestTotal = quizScores.kana_dash + quizScores.quote_builder + quizScores.vocab_duel;
  const gamesPct = roomId === "ar" ? clampPct((sentencesPct + grammarPct) / 2) : clampPct(quizBestTotal / 450 * 100);
  const axes = [
    {
      id: "primary",
      label: labels.primary,
      percent: primaryPct,
      detail: `${primaryDone} / ${totals.primaryScriptIds.length}`
    },
    {
      id: "secondary",
      label: labels.secondary,
      percent: secondaryPct,
      detail: `${secondaryDone} / ${totals.secondaryScriptIds.length}`
    },
    {
      id: "sentences",
      label: labels.sentences,
      percent: sentencesPct,
      detail: `${sentencesDone} / ${totals.sentenceIds.length}`
    },
    {
      id: "grammar",
      label: labels.grammar,
      percent: grammarPct,
      detail: `${grammarDone} / ${totals.grammarIds.length}`
    },
    {
      id: "games",
      label: labels.games,
      percent: gamesPct,
      detail: roomId === "ar" ? "تقدّم التطبيق الذاتي" : `${quizBestTotal} نقطة`
    }
  ];
  const overallPercent = clampPct(
    axes.reduce((sum, axis) => sum + axis.percent, 0) / axes.length
  );
  return {
    overallPercent,
    levelLabel: levelTitleFromPercent(roomId, overallPercent),
    practicedTotal: primaryDone + secondaryDone + sentencesDone + grammarDone,
    axes,
    quizBestTotal
  };
}
const AI_KIND_LABELS = [
  { id: "word", label: "مفردات" },
  { id: "sentence", label: "جمل" },
  { id: "grammar", label: "قواعد" },
  { id: "example", label: "أمثلة" }
];
function AiGenerator({
  roomId,
  color,
  colorAlt,
  lang
}) {
  const gen = useServerFn(generateLanguageContent);
  const [kind, setKind] = reactExports.useState("grammar");
  const [items, setItems] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(false);
  const [error, setError] = reactExports.useState(null);
  const [level, setLevel] = reactExports.useState("beginner");
  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await gen({ data: { lang: roomId, kind, level, count: 6 } });
      if (res.error) setError(res.error);
      setItems((prev) => [...res.items, ...prev].slice(0, 60));
    } catch {
      setError("تعذر التوليد");
    } finally {
      setLoading(false);
    }
  };
  const levelLabels = {
    beginner: "مبتدئ",
    intermediate: "متوسط",
    advanced: "متقدم"
  };
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai", style: { borderColor: `${color}38` }, children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-head", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-title", style: { color }, children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Sparkles, { size: 16 }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 93,
          columnNumber: 11
        }, this),
        " استوديو التمارين الذكي"
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 92,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-levels", children: ["beginner", "intermediate", "advanced"].map((l) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "button",
        {
          type: "button",
          className: `lr-ai-level ${level === l ? "active" : ""}`,
          onClick: () => setLevel(l),
          style: level === l ? {
            background: `linear-gradient(135deg, ${color}, ${colorAlt})`,
            color: "#fff",
            borderColor: "transparent"
          } : void 0,
          children: levelLabels[l]
        },
        l,
        false,
        {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 97,
          columnNumber: 13
        },
        this
      )) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 95,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 91,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-kinds", role: "tablist", "aria-label": "نوع التمارين الذكية", children: AI_KIND_LABELS.map((k) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": kind === k.id,
        className: `lr-ai-kind ${kind === k.id ? "active" : ""}`,
        onClick: () => setKind(k.id),
        style: kind === k.id ? {
          borderColor: `${color}55`,
          background: `${color}1e`,
          color
        } : void 0,
        children: k.label
      },
      k.id,
      false,
      {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 120,
        columnNumber: 11
      },
      this
    )) }, void 0, false, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 118,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "button",
      {
        type: "button",
        className: "lr-ai-generate",
        onClick: load,
        disabled: loading,
        style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` },
        children: loading ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(jsxDevRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(LoaderCircle, { size: 16, className: "lr-spin" }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 151,
            columnNumber: 13
          }, this),
          " جارٍ التوليد..."
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 150,
          columnNumber: 11
        }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(jsxDevRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Sparkles, { size: 16 }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 155,
            columnNumber: 13
          }, this),
          " توليد المزيد"
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 154,
          columnNumber: 11
        }, this)
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 142,
        columnNumber: 7
      },
      this
    ),
    error && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-error", children: error }, void 0, false, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 159,
      columnNumber: 17
    }, this),
    items.length > 0 && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-list", children: items.map((it, i) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "button",
      {
        type: "button",
        className: "lr-ai-item",
        onClick: () => speak(it.native, lang),
        style: { borderColor: `${color}33` },
        children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-row", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-native", style: { color }, children: it.native }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 171,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 14, style: { color, flexShrink: 0 } }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 174,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 170,
            columnNumber: 15
          }, this),
          it.translit && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-translit", children: it.translit }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 176,
            columnNumber: 31
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-meaning", children: it.meaning }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 177,
            columnNumber: 15
          }, this),
          it.example && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-example", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(FileText, { size: 13, style: { flexShrink: 0 } }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 180,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: it.example }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 181,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 179,
            columnNumber: 17
          }, this),
          it.note && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-note", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Lightbulb, { size: 13, style: { flexShrink: 0 } }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 186,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: it.note }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 187,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 185,
            columnNumber: 17
          }, this)
        ]
      },
      i,
      true,
      {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 163,
        columnNumber: 13
      },
      this
    )) }, void 0, false, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 161,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
    lineNumber: 90,
    columnNumber: 5
  }, this);
}
function LanguageCoach({
  roomId,
  color,
  colorAlt,
  lang
}) {
  const askSrv = useServerFn(askLanguageCoach);
  const [question, setQuestion] = reactExports.useState("");
  const [loading, setLoading] = reactExports.useState(false);
  const [error, setError] = reactExports.useState(null);
  const [reply, setReply] = reactExports.useState(null);
  const submit = async () => {
    const q = question.trim();
    if (!q || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await askSrv({ data: { lang: roomId, question: q } });
      if (res.error) setError(res.error);
      setReply(res.reply || null);
    } catch {
      setError("تعذر الاتصال بمساعد اللغة حالياً");
    } finally {
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-coach", style: { borderColor: `${color}44` }, children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-title", style: { color, marginBottom: 10 }, children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(MessageSquare, { size: 16 }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 234,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "اسأل مساعد اللغة" }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 235,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 233,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-coach-row", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "input",
        {
          className: "lr-coach-input",
          value: question,
          onChange: (e) => setQuestion(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") void submit();
          },
          placeholder: "اسأل عن قاعدة، معنى كلمة، أو الفرق بين تعبيرين..."
        },
        void 0,
        false,
        {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 238,
          columnNumber: 9
        },
        this
      ),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "button",
        {
          type: "button",
          className: "lr-coach-send",
          onClick: () => void submit(),
          disabled: loading || !question.trim(),
          "aria-label": "إرسال السؤال",
          style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` },
          children: loading ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(LoaderCircle, { size: 16, className: "lr-spin" }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 255,
            columnNumber: 22
          }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Send, { size: 16 }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 255,
            columnNumber: 66
          }, this)
        },
        void 0,
        false,
        {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 247,
          columnNumber: 9
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 237,
      columnNumber: 7
    }, this),
    error && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-error", children: error }, void 0, false, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 258,
      columnNumber: 17
    }, this),
    reply && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-coach-reply", style: { borderColor: `${color}33` }, children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { className: "lr-coach-answer", children: reply.answer }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 261,
        columnNumber: 11
      }, this),
      reply.example && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "button",
        {
          type: "button",
          className: "lr-grammar-example lr-clickable",
          onClick: () => speak(reply.example || "", lang),
          children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-grammar-native", style: { color }, children: reply.example }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 268,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 14, style: { color } }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 271,
              columnNumber: 15
            }, this)
          ]
        },
        void 0,
        true,
        {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 263,
          columnNumber: 13
        },
        this
      ),
      reply.translit && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-translit", style: { marginTop: 6 }, children: reply.translit }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 275,
        columnNumber: 13
      }, this),
      reply.tip && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-ai-note", style: { marginTop: 6 }, children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Lightbulb, { size: 13, style: { flexShrink: 0 } }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 281,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: reply.tip }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 282,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 280,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 260,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
    lineNumber: 232,
    columnNumber: 5
  }, this);
}
function LanguageRoomContent({
  roomId,
  tab,
  color,
  colorAlt
}) {
  const [quizOpen, setQuizOpen] = reactExports.useState(false);
  const [scriptIdx, setScriptIdx] = reactExports.useState(0);
  const [sentenceIdx, setSentenceIdx] = reactExports.useState(0);
  const [grammarIdx, setGrammarIdx] = reactExports.useState(0);
  const [confirmReset, setConfirmReset] = reactExports.useState(false);
  const isLearnRoom = roomId === "jp" || roomId === "en" || roomId === "ar";
  const learnRoomId = isLearnRoom ? roomId : "jp";
  const [progress, setProgress] = reactExports.useState(
    () => loadRoomProgress(learnRoomId)
  );
  const [quizScores, setQuizScores] = reactExports.useState(
    () => loadRoomQuizScores(learnRoomId)
  );
  reactExports.useEffect(() => {
    if (!isLearnRoom) return;
    setScriptIdx(0);
    setSentenceIdx(0);
    setGrammarIdx(0);
    setConfirmReset(false);
    setProgress(loadRoomProgress(learnRoomId));
    setQuizScores(loadRoomQuizScores(learnRoomId));
  }, [isLearnRoom, learnRoomId]);
  const curriculum = LANGUAGE_CURRICULA[learnRoomId];
  const totals = reactExports.useMemo(() => getRoomCurriculumTotals(learnRoomId), [learnRoomId]);
  const practicedSet = reactExports.useMemo(() => new Set(progress.practicedIds), [progress.practicedIds]);
  const mastery = reactExports.useMemo(
    () => computeMasterySummary(learnRoomId, progress, totals, quizScores),
    [learnRoomId, progress, totals, quizScores]
  );
  if (!isLearnRoom) return null;
  const lang = curriculum.lang;
  const practiceAndSpeak = (itemId, textToSpeak) => {
    speak(textToSpeak, lang);
    setProgress((prev) => {
      const next = markItemPracticed(prev, itemId);
      if (next !== prev) saveRoomProgress(learnRoomId, next);
      return next;
    });
  };
  const handleCloseQuiz = () => {
    setQuizOpen(false);
    setQuizScores(loadRoomQuizScores(learnRoomId));
  };
  const handleResetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setProgress(clearRoomProgress(learnRoomId));
    setConfirmReset(false);
  };
  const quizBanner = roomId === "jp" || roomId === "en" ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
    "button",
    {
      type: "button",
      className: "lr-quiz-banner",
      onClick: () => setQuizOpen(true),
      style: {
        background: `linear-gradient(135deg, ${color}22, ${colorAlt}18)`,
        borderColor: `${color}44`
      },
      children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Trophy, { size: 18, style: { color, flexShrink: 0 } }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 376,
          columnNumber: 9
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-quiz-banner-text", children: roomId === "jp" ? "ساحة ألعاب اليابانية — 3 تحديات تفاعلية للحفظ والنطق" : "ساحة ألعاب الإنجليزية — 3 تحديات تفاعلية للمفردات والجمل" }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 377,
          columnNumber: 9
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
          "span",
          {
            className: "lr-quiz-banner-badge",
            style: { color, borderColor: `${color}44`, background: `${color}18` },
            children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Sparkles, { size: 14 }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 386,
                columnNumber: 11
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "ابدأ اللعب" }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 387,
                columnNumber: 11
              }, this)
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 382,
            columnNumber: 9
          },
          this
        )
      ]
    },
    void 0,
    true,
    {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 367,
      columnNumber: 7
    },
    this
  ) : null;
  const quizModal = quizOpen && (roomId === "jp" || roomId === "en") ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
    LanguageQuizModal,
    {
      roomId,
      color,
      colorAlt,
      onClose: handleCloseQuiz
    },
    void 0,
    false,
    {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 394,
      columnNumber: 7
    },
    this
  ) : null;
  if (tab === 0) {
    const activeScript = curriculum.scriptGroups[scriptIdx] ?? curriculum.scriptGroups[0];
    const doneInGroup = activeScript.items.filter((it) => practicedSet.has(it.id)).length;
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-section", children: [
      quizBanner,
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-subtabs", role: "tablist", "aria-label": "أقسام الأحرف والأرقام", children: curriculum.scriptGroups.map((group, idx) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": scriptIdx === idx,
          className: `lr-subtab ${scriptIdx === idx ? "active" : ""}`,
          onClick: () => setScriptIdx(idx),
          style: scriptIdx === idx ? {
            background: `linear-gradient(135deg, ${color}, ${colorAlt})`,
            color: "#fff"
          } : void 0,
          children: group.label
        },
        group.id,
        false,
        {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 412,
          columnNumber: 13
        },
        this
      )) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 410,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-curriculum-meta", children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: curriculum.standardLabel }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 434,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { "aria-hidden": "true", children: "·" }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 435,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "tabular-nums", style: { color }, children: [
          "المتدرَّب: ",
          doneInGroup,
          " / ",
          activeScript.items.length
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 436,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 433,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { className: "lr-subtitle", children: activeScript.subtitle }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 440,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-chars-grid", children: activeScript.items.map((c) => {
        const practiced = practicedSet.has(c.id);
        return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
          "button",
          {
            type: "button",
            className: `lr-char-card lr-clickable ${practiced ? "practiced" : ""}`,
            style: {
              borderColor: practiced ? color : `${color}40`,
              background: practiced ? `${color}16` : void 0
            },
            onClick: () => practiceAndSpeak(c.id, c.speakText ?? c.ch),
            title: "استمع وتثبيت التعلّم",
            children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-char-glyph", style: { color }, children: c.ch }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 457,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-char-romaji", children: c.romaji }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 460,
                columnNumber: 17
              }, this),
              c.sub && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-char-sub", children: c.sub }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 461,
                columnNumber: 27
              }, this),
              c.badge && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-char-note", style: { color }, children: c.badge }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 463,
                columnNumber: 19
              }, this),
              practiced ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(CircleCheck, { size: 12, className: "lr-speak-icon", style: { color } }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 468,
                columnNumber: 19
              }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 12, className: "lr-speak-icon", style: { color } }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 470,
                columnNumber: 19
              }, this)
            ]
          },
          c.id,
          true,
          {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 446,
            columnNumber: 15
          },
          this
        );
      }) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 442,
        columnNumber: 9
      }, this),
      quizModal
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 407,
      columnNumber: 7
    }, this);
  }
  if (tab === 1) {
    const activeSent = curriculum.sentenceGroups[sentenceIdx] ?? curriculum.sentenceGroups[0];
    const doneInGroup = activeSent.items.filter((it) => practicedSet.has(it.id)).length;
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-section", children: [
      quizBanner,
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-subtabs", role: "tablist", "aria-label": "أقسام الجمل اليومية", children: curriculum.sentenceGroups.map((group, idx) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": sentenceIdx === idx,
          className: `lr-subtab ${sentenceIdx === idx ? "active" : ""}`,
          onClick: () => setSentenceIdx(idx),
          style: sentenceIdx === idx ? {
            background: `linear-gradient(135deg, ${color}, ${colorAlt})`,
            color: "#fff"
          } : void 0,
          children: group.label
        },
        group.id,
        false,
        {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 492,
          columnNumber: 13
        },
        this
      )) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 490,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-curriculum-meta", children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: activeSent.label }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 514,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { "aria-hidden": "true", children: "·" }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 515,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "tabular-nums", style: { color }, children: [
          "المتدرَّب: ",
          doneInGroup,
          " / ",
          activeSent.items.length
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 516,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 513,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { className: "lr-subtitle", children: activeSent.subtitle }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 520,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-sent-list", children: activeSent.items.map((s) => {
        const practiced = practicedSet.has(s.id);
        return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
          "button",
          {
            type: "button",
            className: `lr-sent-card lr-clickable ${practiced ? "practiced" : ""}`,
            style: {
              borderColor: practiced ? color : `${color}40`,
              background: practiced ? `${color}14` : void 0
            },
            onClick: () => practiceAndSpeak(s.id, s.native),
            children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-sent-row", children: [
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-sent-native", style: { color }, children: s.native }, void 0, false, {
                  fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                  lineNumber: 537,
                  columnNumber: 19
                }, this),
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-item-icons", children: [
                  practiced && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(CircleCheck, { size: 15, style: { color } }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                    lineNumber: 541,
                    columnNumber: 35
                  }, this),
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 16, style: { color, flexShrink: 0 } }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                    lineNumber: 542,
                    columnNumber: 21
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                  lineNumber: 540,
                  columnNumber: 19
                }, this)
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 536,
                columnNumber: 17
              }, this),
              s.translit && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-sent-trans", children: s.translit }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 545,
                columnNumber: 32
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-sent-meaning", children: s.meaning }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 546,
                columnNumber: 17
              }, this)
            ]
          },
          s.id,
          true,
          {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 526,
            columnNumber: 15
          },
          this
        );
      }) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 522,
        columnNumber: 9
      }, this),
      quizModal
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 487,
      columnNumber: 7
    }, this);
  }
  if (tab === 2) {
    const activeGrammar = curriculum.grammarGroups[grammarIdx] ?? curriculum.grammarGroups[0];
    const doneInGroup = activeGrammar.items.filter((it) => practicedSet.has(it.id)).length;
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-section", children: [
      quizBanner,
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-subtabs", role: "tablist", "aria-label": "أقسام القواعد اللغوية", children: curriculum.grammarGroups.map((group, idx) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": grammarIdx === idx,
          className: `lr-subtab ${grammarIdx === idx ? "active" : ""}`,
          onClick: () => setGrammarIdx(idx),
          style: grammarIdx === idx ? {
            background: `linear-gradient(135deg, ${color}, ${colorAlt})`,
            color: "#fff"
          } : void 0,
          children: group.label
        },
        group.id,
        false,
        {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 567,
          columnNumber: 13
        },
        this
      )) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 565,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-curriculum-meta", children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(BookOpen, { size: 14, style: { color } }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 589,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: activeGrammar.label }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 590,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { "aria-hidden": "true", children: "·" }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 591,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "tabular-nums", style: { color }, children: [
          "المتدرَّب: ",
          doneInGroup,
          " / ",
          activeGrammar.items.length
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 592,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 588,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { className: "lr-subtitle", children: activeGrammar.subtitle }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 596,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-grammar-list", children: activeGrammar.items.map((g) => {
        const practiced = practicedSet.has(g.id);
        return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
          "div",
          {
            className: `lr-grammar-card ${practiced ? "practiced" : ""}`,
            style: {
              borderColor: practiced ? color : `${color}40`
            },
            children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-sent-row", style: { marginBottom: 6 }, children: [
                /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-grammar-title", style: { color, marginBottom: 0 }, children: g.title }, void 0, false, {
                  fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                  lineNumber: 610,
                  columnNumber: 19
                }, this),
                practiced && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(CircleCheck, { size: 15, style: { color, flexShrink: 0 } }, void 0, false, {
                  fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                  lineNumber: 613,
                  columnNumber: 33
                }, this)
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 609,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-grammar-explain", children: g.explain }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 615,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
                "button",
                {
                  type: "button",
                  className: "lr-grammar-example lr-clickable",
                  onClick: () => practiceAndSpeak(g.id, g.example),
                  children: [
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-grammar-native", style: { color }, children: g.example }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                      lineNumber: 621,
                      columnNumber: 19
                    }, this),
                    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 14, style: { color, flexShrink: 0 } }, void 0, false, {
                      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                      lineNumber: 624,
                      columnNumber: 19
                    }, this)
                  ]
                },
                void 0,
                true,
                {
                  fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                  lineNumber: 616,
                  columnNumber: 17
                },
                this
              ),
              g.translit && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-grammar-translit", children: g.translit }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 626,
                columnNumber: 32
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-grammar-meaning", children: g.meaning }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 627,
                columnNumber: 17
              }, this)
            ]
          },
          g.id,
          true,
          {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 602,
            columnNumber: 15
          },
          this
        );
      }) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 598,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-title", style: { color, marginTop: 18 }, children: "محادثة قصيرة للتطبيق" }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 633,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-dialogue", children: curriculum.dialogues.map((d, i) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "button",
        {
          type: "button",
          className: `lr-bubble lr-bubble-${i % 2} lr-clickable`,
          onClick: () => speak(d.native, lang),
          children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-who", style: { color }, children: [
              d.who,
              " ",
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Volume2, { size: 12 }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 645,
                columnNumber: 25
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 644,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-bubble-native", children: d.native }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 647,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-bubble-meaning", children: d.meaning }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 648,
              columnNumber: 15
            }, this)
          ]
        },
        i,
        true,
        {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 638,
          columnNumber: 13
        },
        this
      )) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 636,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(LanguageCoach, { roomId: learnRoomId, color, colorAlt, lang }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 653,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(AiGenerator, { roomId: learnRoomId, color, colorAlt, lang }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 654,
        columnNumber: 9
      }, this),
      quizModal
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 562,
      columnNumber: 7
    }, this);
  }
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-section", children: [
    quizBanner,
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-mastery-card", style: { borderColor: `${color}40` }, children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-mastery-top", children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-mastery-kicker", children: curriculum.standardLabel }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 667,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-mastery-level", style: { color }, children: mastery.levelLabel }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 668,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-mastery-sub tabular-nums", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
              "عناصر متدرَّب عليها: ",
              mastery.practicedTotal
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 672,
              columnNumber: 15
            }, this),
            roomId !== "ar" && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(jsxDevRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { "aria-hidden": "true", children: " · " }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 675,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
                "مجموع أعلى النقاط: ",
                mastery.quizBestTotal
              ] }, void 0, true, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 676,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 674,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 671,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 666,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-mastery-score tabular-nums", style: { color }, children: [
          mastery.overallPercent,
          "%"
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 681,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 665,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-level-list", children: mastery.axes.map((axis) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-level-row", children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-level-head", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: axis.label }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 690,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-level-metrics tabular-nums", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-level-detail", children: axis.detail }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 692,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { "aria-hidden": "true", children: "·" }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 693,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { style: { color }, children: [
              axis.percent,
              "%"
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 694,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 691,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 689,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-level-bar", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
          "div",
          {
            className: "lr-level-fill",
            style: {
              width: `${axis.percent}%`,
              background: `linear-gradient(90deg, ${color}, ${colorAlt})`
            }
          },
          void 0,
          false,
          {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 698,
            columnNumber: 17
          },
          this
        ) }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 697,
          columnNumber: 15
        }, this)
      ] }, axis.id, true, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 688,
        columnNumber: 13
      }, this)) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 686,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-mastery-foot", children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "lr-mastery-hint", children: "يُحدَّث مستواك تلقائياً عند الاستماع للحروف والجمل والقواعد وألعاب التدريب." }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 711,
          columnNumber: 11
        }, this),
        mastery.practicedTotal > 0 && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-reset-wrap", children: confirmReset ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(jsxDevRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
            "button",
            {
              type: "button",
              className: "lr-reset-btn confirm",
              onClick: handleResetProgress,
              children: "تأكيد التصفير"
            },
            void 0,
            false,
            {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 718,
              columnNumber: 19
            },
            this
          ),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
            "button",
            {
              type: "button",
              className: "lr-reset-btn",
              onClick: () => setConfirmReset(false),
              children: "إلغاء"
            },
            void 0,
            false,
            {
              fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
              lineNumber: 725,
              columnNumber: 19
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 717,
          columnNumber: 17
        }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
          "button",
          {
            type: "button",
            className: "lr-reset-btn",
            onClick: handleResetProgress,
            children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(RotateCcw, { size: 13 }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 739,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "إعادة ضبط" }, void 0, false, {
                fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
                lineNumber: 740,
                columnNumber: 19
              }, this)
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
            lineNumber: 734,
            columnNumber: 17
          },
          this
        ) }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
          lineNumber: 715,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
        lineNumber: 710,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
      lineNumber: 664,
      columnNumber: 7
    }, this),
    quizModal
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/rooms/LanguageRoomContent.tsx",
    lineNumber: 661,
    columnNumber: 5
  }, this);
}
const GUIDE = [
  {
    title: "ما الذي يقدمه تطبيق OTAKA؟",
    text: "منصة عربية تجمع غرف تعلّم اللغات (اليابانية، الإنجليزية، والعربية الفصحى)، ودروس الرسم، ومتابعة الأنمي والمانجا، والألعاب التفاعلية."
  },
  {
    title: "كيف تبدأ داخل الساحة؟",
    text: "تعرّف على المسار المناسب من اختبار تحديد المسار هنا، ثم ادخل إلى غرفة اللغة أو الرسم لمتابعة الدروس وتجربة النطق المباشر."
  },
  {
    title: "قائمة المتابعة الشخصية",
    text: "يمكنك تسجيل ما تشاهده أو تقرؤه في قسم الأنمي ومتابعة تقدم الحلقات تلقائياً من داخل ملفك الشخصي."
  },
  {
    title: "الرسائل والمجموعات",
    text: "افتح قسم الرسائل للتواصل الفوري مع الأعضاء أو إنشاء مجموعات دراسة ونقاش خاصة."
  }
];
const QUIZ = [
  {
    q: "ما هدفك الأول في OTAKA؟",
    opts: [
      { label: "تعلّم اليابانية وقراءتها", track: "jp" },
      { label: "تحسين مهارات الرسم", track: "drawing" },
      { label: "متابعة الأنمي والمانجا", track: "anime" },
      { label: "الألعاب والاختبارات", track: "games" }
    ]
  },
  {
    q: "ما مستواك الحالي في اليابانية؟",
    opts: [
      { label: "مبتدئ من الصفر", track: "jp" },
      { label: "أعرف الهيراغانا فقط", track: "jp" },
      { label: "أركز على المفردات والمحادثة", track: "en" },
      { label: "لست مهتماً بتعلّم اللغة الآن", track: "anime" }
    ]
  }
];
const TRACK_INFO = {
  jp: {
    title: "غرفة تعلّم اليابانية",
    desc: "ابدأ بجدول الهيراغانا والكاتاكانا واستمع للنطق مباشرة، ثم جرّب الجمل اليومية.",
    kind: "room",
    target: "jp"
  },
  en: {
    title: "غرفة تعلّم الإنجليزية",
    desc: "طوّر رصيدك من الجمل اليومية وقواعد المحادثة الأساسية.",
    kind: "room",
    target: "en"
  },
  drawing: {
    title: "غرفة تعلّم الرسم",
    desc: "ابدأ بدروس رسم الوجه والعيون وشارك في التحديات الأسبوعية.",
    kind: "room",
    target: "drawing"
  },
  anime: {
    title: "قسم الأنمي والمانجا",
    desc: "تصفّح جدول الحلقات القادمة والأعمال الرائجة ورتّب قائمة متابعتك.",
    kind: "section",
    target: "anime"
  },
  games: {
    title: "قسم الألعاب",
    desc: "اختبر معرفتك بشخصيات واقتباسات الأنمي في جولات تفاعلية.",
    kind: "section",
    target: "games"
  }
};
const RULES = [
  { n: "1", title: "الاحترام المتبادل", text: "التعامل بلباقة مع جميع الأعضاء باختلاف مستوياتهم واهتماماتهم." },
  { n: "2", title: "تنبيه الحرق (سبويلر)", text: "اذكر عنوان العمل واكتب تنبيه [حرق] قبل مناقشة أي أحداث مهمة." },
  { n: "3", title: "محتوى مناسب للجميع", text: "الحفاظ على محتوى آمن ولائق في جميع الغرف العامة والمحادثات." },
  { n: "4", title: "تخصيص الغرف", text: "الالتزام بموضوع كل غرفة تعليمية لتسهيل المراجعة والفهم على بقية الأعضاء." }
];
const INTRO = [
  {
    title: "محتوى OTAKA الفعلي",
    items: [
      "5 غرف تفاعلية (اليابانية، الإنجليزية، العربية، الاستقبال، الرسم)",
      "دليل رسمي لمشاهدة الأنمي وقراءة المانجا وتوقيت الحلقات عبر AniList",
      "لعبتان تفاعليتان لشخصيات واقتباسات الأنمي",
      "قائمة متابعة محلية مرتبطة بالملف الشخصي"
    ]
  }
];
function WelcomeRoomContent({ tab, color, colorAlt }) {
  const [answers, setAnswers] = reactExports.useState({});
  const [showResult, setShowResult] = reactExports.useState(false);
  const recommendedKey = answers[0] || answers[1] || "jp";
  const rec = TRACK_INFO[recommendedKey] || TRACK_INFO.jp;
  if (tab === 0) {
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("section", { className: "lr-section", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-title", style: { color }, children: "دليل البداية" }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 109,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-guide", children: GUIDE.map((g, i) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-guide-card", style: { borderColor: `${color}33` }, children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-guide-icon", style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` }, children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Compass, { size: 20, color: "#fff" }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
          lineNumber: 114,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
          lineNumber: 113,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h4", { children: g.title }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 117,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { children: g.text }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 118,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
          lineNumber: 116,
          columnNumber: 15
        }, this)
      ] }, i, true, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 112,
        columnNumber: 13
      }, this)) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 110,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
      lineNumber: 108,
      columnNumber: 7
    }, this);
  }
  if (tab === 1) {
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("section", { className: "lr-section", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-title", style: { color }, children: "تحديد المسار الأنسب لك" }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 130,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-quiz", children: [
        QUIZ.map((q, i) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-quiz-card", style: { borderColor: `${color}33` }, children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-quiz-q", children: [
            i + 1,
            ". ",
            q.q
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 134,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-quiz-opts", children: q.opts.map((o) => {
            const selected = answers[i] === o.track;
            return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                className: "wr-quiz-opt",
                onClick: () => {
                  setAnswers((prev) => ({ ...prev, [i]: o.track }));
                  setShowResult(false);
                },
                style: {
                  borderColor: selected ? color : `${color}40`,
                  background: selected ? `${color}30` : void 0,
                  fontWeight: selected ? 700 : 500
                },
                children: o.label
              },
              o.label,
              false,
              {
                fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
                lineNumber: 139,
                columnNumber: 21
              },
              this
            );
          }) }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 135,
            columnNumber: 15
          }, this)
        ] }, i, true, {
          fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
          lineNumber: 133,
          columnNumber: 13
        }, this)),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
          "button",
          {
            type: "button",
            className: "wr-quiz-submit",
            onClick: () => setShowResult(true),
            style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` },
            children: "عرض التوصية المناسبة"
          },
          void 0,
          false,
          {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 161,
            columnNumber: 11
          },
          this
        ),
        showResult && /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-guide-card", style: { borderColor: color }, children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-guide-icon", style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` }, children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(BookOpen, { size: 20, color: "#fff" }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 173,
            columnNumber: 17
          }, this) }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 172,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { style: { flex: 1 }, children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h4", { children: [
              "ننصح بالبدء في: ",
              rec.title
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
              lineNumber: 176,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { style: { marginBottom: 10 }, children: rec.desc }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
              lineNumber: 177,
              columnNumber: 17
            }, this),
            rec.kind === "room" ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              Link,
              {
                to: "/room/$id",
                params: { id: rec.target },
                className: "ogr-back-btn",
                style: { marginTop: 0, padding: "8px 16px", fontSize: "0.82rem" },
                children: "الانتقال إلى الغرفة"
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
                lineNumber: 179,
                columnNumber: 19
              },
              this
            ) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              Link,
              {
                to: "/dashboard",
                search: { section: rec.target },
                className: "ogr-back-btn",
                style: { marginTop: 0, padding: "8px 16px", fontSize: "0.82rem" },
                children: "فتح القسم الآن"
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
                lineNumber: 188,
                columnNumber: 19
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 175,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
          lineNumber: 171,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 131,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
      lineNumber: 129,
      columnNumber: 7
    }, this);
  }
  if (tab === 2) {
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("section", { className: "lr-section", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-title", style: { color }, children: "قواعد الساحة" }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 208,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-rules", children: RULES.map((r, i) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-rule", style: { borderColor: `${color}33` }, children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-rule-num", style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})` }, children: r.n }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
          lineNumber: 212,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h4", { children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(ShieldCheck, { size: 14, style: { display: "inline", verticalAlign: "middle", marginInlineEnd: 6 } }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
              lineNumber: 216,
              columnNumber: 21
            }, this),
            r.title
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 216,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { children: r.text }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
            lineNumber: 217,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
          lineNumber: 215,
          columnNumber: 15
        }, this)
      ] }, i, true, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 211,
        columnNumber: 13
      }, this)) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 209,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
      lineNumber: 207,
      columnNumber: 7
    }, this);
  }
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("section", { className: "lr-section", children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-title", style: { color }, children: "نظرة عامة على الساحة" }, void 0, false, {
      fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
      lineNumber: 228,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-intro", children: INTRO.map((b, i) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-intro-card", style: { borderColor: `${color}33` }, children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "wr-intro-head", children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Users, { size: 18, color }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
          lineNumber: 233,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h4", { children: b.title }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
          lineNumber: 234,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 232,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("ul", { children: b.items.map((it, j) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("li", { children: it }, j, false, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 238,
        columnNumber: 17
      }, this)) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
        lineNumber: 236,
        columnNumber: 13
      }, this)
    ] }, i, true, {
      fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
      lineNumber: 231,
      columnNumber: 11
    }, this)) }, void 0, false, {
      fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
      lineNumber: 229,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/rooms/WelcomeRoomContent.tsx",
    lineNumber: 227,
    columnNumber: 5
  }, this);
}
const JOINED_KEY = "otaka:drawing:joined";
const LESSONS = [
  { lvl: "مبتدئ", title: "أساسيات رسم الوجه بأسلوب الأنمي", time: "15 دقيقة", Icon: User },
  { lvl: "مبتدئ", title: "العيون المعبّرة ونسب الرأس", time: "20 دقيقة", Icon: Eye },
  { lvl: "متوسط", title: "تشريح الجسم ووضعيات الحركة", time: "35 دقيقة", Icon: Activity },
  { lvl: "متوسط", title: "رسم الشعر وتدفّق الخطوط", time: "25 دقيقة", Icon: Wind },
  { lvl: "متقدم", title: "التلوين الرقمي وبناء الظلال", time: "45 دقيقة", Icon: Palette },
  { lvl: "متقدم", title: "الخلفيات والمنظور المعماري", time: "50 دقيقة", Icon: Layers }
];
const GALLERY = [
  { artist: "@Kenji_Art", title: "لوحة الساكورا", likes: 248, Icon: Flower2 },
  { artist: "@MangaKai", title: "غروب الساموراي", likes: 192, Icon: Swords },
  { artist: "@ChibiQueen", title: "تصميم تشيبي", likes: 156, Icon: Sparkles },
  { artist: "@DigitalSora", title: "مدينة مستقبلية", likes: 134, Icon: Building2 },
  { artist: "@InkMaster", title: "روح التنين", likes: 287, Icon: Flame },
  { artist: "@PastelDream", title: "إضاءة ليلية", likes: 201, Icon: Palette }
];
const CHALLENGES = [
  { id: "c-eyes", title: "تحدي الأسبوع: عيون بعاطفة", desc: "ارسم عيناً تعكس الغضب أو الحزن.", days: 3, joined: 47 },
  { id: "c-oc", title: "تحدي شهري: شخصيتك الأصلية", desc: "صمّم شخصية أصلية متكاملة مع خلفية قصصية.", days: 18, joined: 23 },
  { id: "c-chibi", title: "تحدي سريع: تشيبي في 10 دقائق", desc: "اختبر سرعتك في الرسم البسيط.", days: 1, joined: 89 }
];
const LEVELS = [
  { name: "الأساسيات", pct: 85 },
  { name: "التشريح", pct: 60 },
  { name: "التلوين", pct: 40 },
  { name: "الخلفيات", pct: 20 }
];
function DrawingRoomContent({ tab, color, colorAlt }) {
  const [joinedIds, setJoinedIds] = reactExports.useState([]);
  reactExports.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(JOINED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setJoinedIds(parsed);
      }
    } catch {
    }
  }, []);
  const toggleChallenge = (id) => {
    setJoinedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(JOINED_KEY, JSON.stringify(next));
      } catch {
      }
      return next;
    });
  };
  if (tab === 0) {
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("section", { className: "lr-section", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-title", style: { color }, children: "الدروس" }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 85,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-lessons", children: LESSONS.map(({ lvl, title, time, Icon }) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-lesson", style: { borderColor: `${color}33` }, children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-lesson-icon", style: { background: `linear-gradient(135deg, ${color}, ${colorAlt})`, color: "#fff" }, children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Icon, { size: 22 }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 90,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 89,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-lesson-body", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-lesson-lvl", style: { color }, children: lvl }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
            lineNumber: 93,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-lesson-title", children: title }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
            lineNumber: 94,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-lesson-time", style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Clock, { size: 12 }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
              lineNumber: 96,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: time }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
              lineNumber: 97,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
            lineNumber: 95,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 92,
          columnNumber: 15
        }, this)
      ] }, title, true, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 88,
        columnNumber: 13
      }, this)) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 86,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
      lineNumber: 84,
      columnNumber: 7
    }, this);
  }
  if (tab === 1) {
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("section", { className: "lr-section", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-title", style: { color }, children: "معرض الأعمال" }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 110,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-gallery", children: GALLERY.map(({ artist, title, likes, Icon }) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-art", style: { borderColor: `${color}33` }, children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-art-thumb", style: { background: `linear-gradient(135deg, ${color}40, ${colorAlt}40)`, color: "#fff" }, children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Icon, { size: 32 }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 115,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 114,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-art-title", children: title }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 117,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-art-meta", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: artist }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
            lineNumber: 119,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Heart, { size: 11 }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
              lineNumber: 121,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: likes }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
              lineNumber: 122,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
            lineNumber: 120,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 118,
          columnNumber: 15
        }, this)
      ] }, title, true, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 113,
        columnNumber: 13
      }, this)) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 111,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
      lineNumber: 109,
      columnNumber: 7
    }, this);
  }
  if (tab === 2) {
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("section", { className: "lr-section", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-title", style: { color }, children: "التحديات" }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 135,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-challenges", children: CHALLENGES.map((c) => {
        const isJoined = joinedIds.includes(c.id);
        const totalJoined = c.joined + (isJoined ? 1 : 0);
        return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-challenge", style: { borderColor: `${color}33` }, children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-challenge-head", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h4", { children: c.title }, void 0, false, {
              fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
              lineNumber: 143,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "dr-challenge-days", style: { background: `${color}26`, color }, children: [
              c.days,
              " يوم"
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
              lineNumber: 144,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
            lineNumber: 142,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { children: c.desc }, void 0, false, {
            fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
            lineNumber: 146,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "dr-challenge-foot", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
              totalJoined,
              " مشارك"
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
              lineNumber: 148,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "button",
              {
                type: "button",
                onClick: () => toggleChallenge(c.id),
                style: {
                  background: isJoined ? "rgba(39, 174, 96, 0.25)" : `linear-gradient(135deg, ${color}, ${colorAlt})`,
                  border: isJoined ? "1px solid rgba(39, 174, 96, 0.5)" : "none",
                  color: isJoined ? "#4ade80" : "#fff",
                  minHeight: 38,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6
                },
                children: isJoined ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(jsxDevRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Check, { size: 14 }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
                    lineNumber: 162,
                    columnNumber: 35
                  }, this),
                  " ",
                  /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "تم الانضمام" }, void 0, false, {
                    fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
                    lineNumber: 162,
                    columnNumber: 55
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
                  lineNumber: 162,
                  columnNumber: 33
                }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "انضم" }, void 0, false, {
                  fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
                  lineNumber: 162,
                  columnNumber: 85
                }, this)
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
                lineNumber: 149,
                columnNumber: 19
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
            lineNumber: 147,
            columnNumber: 17
          }, this)
        ] }, c.id, true, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 141,
          columnNumber: 15
        }, this);
      }) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 136,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
      lineNumber: 134,
      columnNumber: 7
    }, this);
  }
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("section", { className: "lr-section", children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h3", { className: "lr-title", style: { color }, children: "مستواي في الرسم" }, void 0, false, {
      fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
      lineNumber: 175,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-level-list", children: LEVELS.map((l) => /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-level-head", children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: l.name }, void 0, false, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 179,
          columnNumber: 44
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: [
          l.pct,
          "%"
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
          lineNumber: 179,
          columnNumber: 65
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 179,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-level-bar", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "lr-level-fill", style: { width: `${l.pct}%`, background: `linear-gradient(90deg, ${color}, ${colorAlt})` } }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 181,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
        lineNumber: 180,
        columnNumber: 13
      }, this)
    ] }, l.name, true, {
      fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
      lineNumber: 178,
      columnNumber: 11
    }, this)) }, void 0, false, {
      fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
      lineNumber: 176,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/rooms/DrawingRoomContent.tsx",
    lineNumber: 174,
    columnNumber: 5
  }, this);
}
const ROOMS = {
  jp: {
    id: "jp",
    badgeText: "あ",
    Icon: BookOpen,
    title: "تعلم اليابانية",
    shortTitle: "اليابانية",
    desc: "هيراغانا · كاتاكانا · أرقام · جسيمات وقواعد N5",
    statNum: "89",
    statLabel: "متعلم",
    color: "#E74C3C",
    colorAlt: "#C0392B",
    tabs: [
      { Icon: Languages, label: "الأحرف" },
      { Icon: MessageSquare, label: "الجمل" },
      { Icon: BookOpen, label: "القواعد" },
      { Icon: ChartColumn, label: "مستواي" }
    ]
  },
  en: {
    id: "en",
    badgeText: "En",
    Icon: Languages,
    title: "تعلم الإنجليزية",
    shortTitle: "الإنجليزية",
    desc: "أبجدية · صوتيات مركّبة · ضمائر · أزمنة CEFR A1-A2",
    statNum: "56",
    statLabel: "متعلم",
    color: "#3498DB",
    colorAlt: "#2980B9",
    tabs: [
      { Icon: Languages, label: "الأحرف" },
      { Icon: MessageSquare, label: "الجمل" },
      { Icon: BookOpen, label: "القواعد" },
      { Icon: ChartColumn, label: "مستواي" }
    ]
  },
  ar: {
    id: "ar",
    badgeText: "ع",
    Icon: BookOpen,
    title: "العربية الفصحى",
    shortTitle: "الفصحى",
    desc: "الحروف وأشكالها · الحركات والتنوين · ضمائر ونحو",
    statNum: "43",
    statLabel: "متعلم",
    color: "#27AE60",
    colorAlt: "#1E8449",
    tabs: [
      { Icon: Languages, label: "الأحرف" },
      { Icon: MessageSquare, label: "الجمل" },
      { Icon: BookOpen, label: "القواعد" },
      { Icon: ChartColumn, label: "مستواي" }
    ]
  },
  welcome: {
    id: "welcome",
    badgeText: "01",
    Icon: Compass,
    title: "استقبال الجدد",
    shortTitle: "الاستقبال",
    desc: "دليل البداية · تحديد المسار · قواعد الساحة · نظرة عامة",
    statNum: "124",
    statLabel: "نشط",
    color: "#FF6B6B",
    colorAlt: "#FF8E8E",
    tabs: [
      { Icon: ListChecks, label: "الدليل" },
      { Icon: CircleQuestionMark, label: "المسار" },
      { Icon: ShieldCheck, label: "القواعد" },
      { Icon: Users, label: "المجتمع" }
    ]
  },
  drawing: {
    id: "drawing",
    badgeText: "Art",
    Icon: Palette,
    title: "تعلم الرسم",
    shortTitle: "الرسم",
    desc: "دروس الرسم · المعرض · التحديات · تتبع التقدم",
    statNum: "67",
    statLabel: "رسام",
    color: "#9B59B6",
    colorAlt: "#8E44AD",
    tabs: [
      { Icon: Pencil, label: "الدروس" },
      { Icon: Image, label: "المعرض" },
      { Icon: Target, label: "التحديات" },
      { Icon: ChartColumn, label: "مستواي" }
    ]
  }
};
function OtakuGoRoom({ roomId }) {
  const room = ROOMS[roomId];
  const [tab, setTab] = reactExports.useState(0);
  if (!room) {
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogd-root", dir: "rtl", style: { padding: 40, textAlign: "center" }, children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h2", { children: "الغرفة غير موجودة" }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
        lineNumber: 146,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Link, { to: "/dashboard", className: "ogr-back-btn", children: "العودة للساحة" }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
        lineNumber: 147,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
      lineNumber: 145,
      columnNumber: 7
    }, this);
  }
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogd-root ogr-root", dir: "rtl", children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      AppShellHeader,
      {
        activeSection: "square",
        rightSlot: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogd-smart-capsule", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Link, { to: "/dashboard", search: { section: "square" }, className: "ogr-back", "aria-label": "رجوع إلى الساحة", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(ChevronRight, { size: 17 }, void 0, false, {
              fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
              lineNumber: 159,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: "رجوع" }, void 0, false, {
              fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
              lineNumber: 160,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
            lineNumber: 158,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "ogd-capsule-sep", "aria-hidden": "true" }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
            lineNumber: 162,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "ogr-capsule-title", children: room.shortTitle }, void 0, false, {
            fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
            lineNumber: 163,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
          lineNumber: 157,
          columnNumber: 11
        }, this)
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
        lineNumber: 154,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogd-main", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogr-workspace", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogr-workspace-main", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "div",
        {
          className: "ogr-header-card ogd-animate-in",
          style: {
            background: `linear-gradient(145deg, ${room.color}22, ${room.color}0a)`,
            borderColor: `${room.color}40`
          },
          children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
              "div",
              {
                className: "ogr-room-icon",
                style: {
                  background: `linear-gradient(135deg, ${room.color}, ${room.colorAlt})`,
                  fontSize: "1.2rem",
                  fontWeight: 900
                },
                children: room.id === "welcome" ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(ArenaSectionIcon, { active: true, size: 26 }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
                  lineNumber: 187,
                  columnNumber: 19
                }, this) : room.id === "drawing" ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Palette, { size: 25 }, void 0, false, {
                  fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
                  lineNumber: 189,
                  columnNumber: 19
                }, this) : room.badgeText
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
                lineNumber: 178,
                columnNumber: 15
              },
              this
            ),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogr-room-info", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h2", { style: { color: room.color }, children: room.title }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
                lineNumber: 195,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { children: room.desc }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
                lineNumber: 196,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
              lineNumber: 194,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogr-room-stats", children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogr-stat-num", style: { color: room.color }, children: room.statNum }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
                lineNumber: 199,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogr-stat-label", children: room.statLabel }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
                lineNumber: 202,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
              lineNumber: 198,
              columnNumber: 15
            }, this)
          ]
        },
        void 0,
        true,
        {
          fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
          lineNumber: 171,
          columnNumber: 13
        },
        this
      ),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogr-tabs ogd-animate-in ogd-delay-1", children: room.tabs.map((t, i) => {
        const TabIcon = t.Icon;
        return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
          "button",
          {
            className: `ogr-tab ${tab === i ? "active" : ""}`,
            onClick: () => setTab(i),
            style: tab === i ? {
              background: `linear-gradient(135deg, ${room.color}, ${room.colorAlt})`,
              color: "#fff",
              borderColor: "transparent",
              boxShadow: `0 4px 15px ${room.color}4d`
            } : void 0,
            children: [
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(TabIcon, { size: 17 }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
                lineNumber: 225,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { children: t.label }, void 0, false, {
                fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
                lineNumber: 226,
                columnNumber: 21
              }, this)
            ]
          },
          t.label,
          true,
          {
            fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
            lineNumber: 210,
            columnNumber: 19
          },
          this
        );
      }) }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
        lineNumber: 206,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogr-content ogd-animate-in ogd-delay-2", children: roomId === "jp" || roomId === "en" || roomId === "ar" ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(LanguageRoomContent, { roomId, tab, color: room.color, colorAlt: room.colorAlt }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
        lineNumber: 234,
        columnNumber: 17
      }, this) : roomId === "welcome" ? /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(WelcomeRoomContent, { tab, color: room.color, colorAlt: room.colorAlt }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
        lineNumber: 236,
        columnNumber: 17
      }, this) : /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(DrawingRoomContent, { tab, color: room.color, colorAlt: room.colorAlt }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
        lineNumber: 238,
        columnNumber: 17
      }, this) }, void 0, false, {
        fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
        lineNumber: 232,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
      lineNumber: 170,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
      lineNumber: 169,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
      lineNumber: 168,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(AppShellBottomNav, { activeSection: "square" }, void 0, false, {
      fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
      lineNumber: 245,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/OtakuGoRoom.tsx",
    lineNumber: 153,
    columnNumber: 5
  }, this);
}
function RoomPage() {
  const {
    id
  } = Route.useParams();
  if (id === "games") {
    return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Navigate, { to: "/dashboard", search: {
      section: "games"
    }, replace: true }, void 0, false, {
      fileName: "/app/applet/src/routes/room.$id.tsx?tsr-split=component",
      lineNumber: 9,
      columnNumber: 12
    }, this);
  }
  const validId = id in ROOMS ? id : "welcome";
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(OtakuGoRoom, { roomId: validId }, void 0, false, {
    fileName: "/app/applet/src/routes/room.$id.tsx?tsr-split=component",
    lineNumber: 14,
    columnNumber: 10
  }, this);
}
export {
  RoomPage as component
};
