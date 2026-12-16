import { Q as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { Q as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { c as createRouter, a as createRootRouteWithContext, u as useRouter, L as Link, O as Outlet, H as HeadContent, S as Scripts, b as createFileRoute, l as lazyRouteComponent } from "../_libs/tanstack__react-router.mjs";
import { W as redirect } from "../_libs/tanstack__router-core.mjs";
import { d as jsxDevRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
function BrandLogo({ size = "sm", as = "span", className = "" }) {
  const isLg = size === "lg";
  const Tag = as;
  const wrapStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: isLg ? 12 : 9,
    direction: "ltr",
    lineHeight: 1,
    margin: 0,
    flexShrink: 0
  };
  const textColStyle = {
    display: "inline-flex",
    flexDirection: "column",
    alignItems: isLg ? "center" : "flex-start",
    justifyContent: "center",
    gap: isLg ? 4 : 2,
    paddingTop: isLg ? 0 : 1
  };
  const wordStyle = {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 800,
    fontSize: isLg ? "clamp(2.15rem, 6vw, 2.8rem)" : "1.12rem",
    lineHeight: 0.95,
    letterSpacing: isLg ? "-0.035em" : "-0.025em",
    background: "linear-gradient(135deg, #FF6B6B 0%, #FFE66D 52%, #4ECDC4 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    display: "inline-block"
  };
  const jpStyle = {
    fontFamily: "'Noto Sans JP', sans-serif",
    fontWeight: 700,
    fontSize: isLg ? "0.78rem" : "0.54rem",
    lineHeight: 1,
    letterSpacing: isLg ? "0.2em" : "0.24em",
    paddingInlineStart: isLg ? 0 : 1,
    color: "rgba(203, 213, 225, 0.82)",
    WebkitTextFillColor: "rgba(203, 213, 225, 0.82)",
    textTransform: "uppercase"
  };
  const iconSize = isLg ? 36 : 28;
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Tag, { className, style: wrapStyle, dir: "ltr", children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      "svg",
      {
        width: iconSize,
        height: iconSize,
        viewBox: "0 0 32 32",
        fill: "none",
        "aria-hidden": "true",
        style: { flexShrink: 0, display: "block" },
        children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("defs", { children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("linearGradient", { id: "otkMarkGrad", x1: "2", y1: "2", x2: "30", y2: "30", gradientUnits: "userSpaceOnUse", children: [
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("stop", { offset: "0%", stopColor: "#FF6B6B" }, void 0, false, {
              fileName: "/app/applet/src/components/BrandLogo.tsx",
              lineNumber: 71,
              columnNumber: 13
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("stop", { offset: "52%", stopColor: "#FFE66D" }, void 0, false, {
              fileName: "/app/applet/src/components/BrandLogo.tsx",
              lineNumber: 72,
              columnNumber: 13
            }, this),
            /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("stop", { offset: "100%", stopColor: "#4ECDC4" }, void 0, false, {
              fileName: "/app/applet/src/components/BrandLogo.tsx",
              lineNumber: 73,
              columnNumber: 13
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/components/BrandLogo.tsx",
            lineNumber: 70,
            columnNumber: 11
          }, this) }, void 0, false, {
            fileName: "/app/applet/src/components/BrandLogo.tsx",
            lineNumber: 69,
            columnNumber: 9
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
            "rect",
            {
              x: "2",
              y: "2",
              width: "28",
              height: "28",
              rx: "9",
              fill: "rgba(255,255,255,0.06)",
              stroke: "url(#otkMarkGrad)",
              strokeWidth: "2"
            },
            void 0,
            false,
            {
              fileName: "/app/applet/src/components/BrandLogo.tsx",
              lineNumber: 76,
              columnNumber: 9
            },
            this
          ),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
            "path",
            {
              d: "M11 21.5L16.2 9.5L21.5 21.5",
              stroke: "url(#otkMarkGrad)",
              strokeWidth: "2.4",
              strokeLinecap: "round",
              strokeLinejoin: "round"
            },
            void 0,
            false,
            {
              fileName: "/app/applet/src/components/BrandLogo.tsx",
              lineNumber: 86,
              columnNumber: 9
            },
            this
          ),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
            "path",
            {
              d: "M9.5 18.5L22.5 13.5",
              stroke: "#FFE66D",
              strokeWidth: "2",
              strokeLinecap: "round"
            },
            void 0,
            false,
            {
              fileName: "/app/applet/src/components/BrandLogo.tsx",
              lineNumber: 93,
              columnNumber: 9
            },
            this
          )
        ]
      },
      void 0,
      true,
      {
        fileName: "/app/applet/src/components/BrandLogo.tsx",
        lineNumber: 61,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { style: textColStyle, children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { style: wordStyle, children: "OTAKA" }, void 0, false, {
        fileName: "/app/applet/src/components/BrandLogo.tsx",
        lineNumber: 101,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { style: jpStyle, "aria-hidden": "true", children: "オタカ" }, void 0, false, {
        fileName: "/app/applet/src/components/BrandLogo.tsx",
        lineNumber: 102,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/components/BrandLogo.tsx",
      lineNumber: 100,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/components/BrandLogo.tsx",
    lineNumber: 60,
    columnNumber: 5
  }, this);
}
const SPLASH_SHOWN_KEY = "otk:pwa-splash-shown:v1";
function PwaSplashOverlay() {
  const [phase, setPhase] = reactExports.useState("hidden");
  reactExports.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem(SPLASH_SHOWN_KEY) === "1") return;
      window.sessionStorage.setItem(SPLASH_SHOWN_KEY, "1");
    } catch {
    }
    setPhase("show");
    const tFade = window.setTimeout(() => setPhase("fade"), 520);
    const tHide = window.setTimeout(() => setPhase("hidden"), 860);
    return () => {
      window.clearTimeout(tFade);
      window.clearTimeout(tHide);
    };
  }, []);
  if (phase === "hidden") return null;
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
    "div",
    {
      className: `ogd-pwa-splash ${phase === "fade" ? "is-fading" : ""}`,
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogd-pwa-splash-aura" }, void 0, false, {
          fileName: "/app/applet/src/components/pwa/PwaSplashOverlay.tsx",
          lineNumber: 34,
          columnNumber: 7
        }, this),
        /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogd-pwa-splash-inner", children: [
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(BrandLogo, { size: "lg" }, void 0, false, {
            fileName: "/app/applet/src/components/pwa/PwaSplashOverlay.tsx",
            lineNumber: 36,
            columnNumber: 9
          }, this),
          /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "ogd-pwa-splash-bar", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("span", { className: "ogd-pwa-splash-fill" }, void 0, false, {
            fileName: "/app/applet/src/components/pwa/PwaSplashOverlay.tsx",
            lineNumber: 38,
            columnNumber: 11
          }, this) }, void 0, false, {
            fileName: "/app/applet/src/components/pwa/PwaSplashOverlay.tsx",
            lineNumber: 37,
            columnNumber: 9
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/components/pwa/PwaSplashOverlay.tsx",
          lineNumber: 35,
          columnNumber: 7
        }, this)
      ]
    },
    void 0,
    true,
    {
      fileName: "/app/applet/src/components/pwa/PwaSplashOverlay.tsx",
      lineNumber: 30,
      columnNumber: 5
    },
    this
  );
}
const DISMISSED_KEY = "ogd:pwa:dismissed:v1";
let initialized = false;
const listeners = /* @__PURE__ */ new Set();
function notifyListeners() {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
    }
  });
}
function initPwaClient() {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;
  window.addEventListener("beforeinstallprompt", (ev) => {
    ev.preventDefault();
    notifyListeners();
  });
  window.addEventListener("appinstalled", () => {
    try {
      window.localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
    }
    notifyListeners();
  });
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {
    });
  }
}
const appCss = "/assets/styles-Bbv14w_W.css";
function NotFoundComponent() {
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h1", { className: "text-7xl font-bold text-foreground", children: "404" }, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 21,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h2", { className: "mt-4 text-xl font-semibold text-foreground", children: "Page not found" }, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 22,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { className: "mt-2 text-sm text-muted-foreground", children: "The page you're looking for doesn't exist or has been moved." }, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 23,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "mt-6", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
      Link,
      {
        to: "/",
        className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
        children: "Go home"
      },
      void 0,
      false,
      {
        fileName: "/app/applet/src/routes/__root.tsx",
        lineNumber: 27,
        columnNumber: 11
      },
      this
    ) }, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 26,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/routes/__root.tsx",
    lineNumber: 20,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/applet/src/routes/__root.tsx",
    lineNumber: 19,
    columnNumber: 5
  }, this);
}
function ErrorComponent({ error, reset }) {
  console.error(error);
  const router2 = useRouter();
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("h1", { className: "text-xl font-semibold tracking-tight text-foreground", children: "This page didn't load" }, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 46,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("p", { className: "mt-2 text-sm text-muted-foreground", children: "Something went wrong on our end. You can try refreshing or head back home." }, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 49,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("div", { className: "mt-6 flex flex-wrap justify-center gap-2", children: [
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "button",
        {
          onClick: () => {
            router2.invalidate();
            reset();
          },
          className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
          children: "Try again"
        },
        void 0,
        false,
        {
          fileName: "/app/applet/src/routes/__root.tsx",
          lineNumber: 53,
          columnNumber: 11
        },
        this
      ),
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(
        "a",
        {
          href: "/",
          className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
          children: "Go home"
        },
        void 0,
        false,
        {
          fileName: "/app/applet/src/routes/__root.tsx",
          lineNumber: 62,
          columnNumber: 11
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 52,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/routes/__root.tsx",
    lineNumber: 45,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/applet/src/routes/__root.tsx",
    lineNumber: 44,
    columnNumber: 5
  }, this);
}
const Route$4 = createRootRouteWithContext()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#090c18" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "OTAKA" },
      { title: "OTAKA" },
      { name: "description", content: "مجتمع OTAKA للأنمي والتعلم والألعاب." },
      { property: "og:title", content: "OTAKA" },
      { property: "og:description", content: "مجتمع OTAKA للأنمي والتعلم والألعاب." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ],
    links: [
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", type: "image/svg+xml", href: "/icon.svg" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/pwa-192x192.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Sans+JP:wght@500;700&family=Space+Grotesk:wght@500;600;700&display=swap"
      },
      {
        rel: "stylesheet",
        href: appCss
      }
    ]
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent
});
function RootShell({ children }) {
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("html", { lang: "ar", dir: "rtl", children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("head", { children: /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(HeadContent, {}, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 118,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 117,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV("body", { children: [
      children,
      /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Scripts, {}, void 0, false, {
        fileName: "/app/applet/src/routes/__root.tsx",
        lineNumber: 122,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 120,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/routes/__root.tsx",
    lineNumber: 116,
    columnNumber: 5
  }, this);
}
function RootComponent() {
  const { queryClient } = Route$4.useRouteContext();
  reactExports.useEffect(() => {
    initPwaClient();
  }, []);
  return /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(QueryClientProvider, { client: queryClient, children: [
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(PwaSplashOverlay, {}, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 137,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDevRuntimeExports.jsxDEV(Outlet, {}, void 0, false, {
      fileName: "/app/applet/src/routes/__root.tsx",
      lineNumber: 138,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/routes/__root.tsx",
    lineNumber: 136,
    columnNumber: 5
  }, this);
}
function entryDestination(reviewMode) {
  return "/dashboard";
}
const Route$3 = createFileRoute()({
  beforeLoad: () => {
    throw redirect({ to: entryDestination(), replace: true });
  },
  head: () => ({
    meta: [
      { title: "OTAKA — مجتمع الأنمي" },
      { name: "description", content: "عالم الأنمي في جيبك - انضم إلى مجتمع OTAKA" },
      { property: "og:title", content: "OTAKA — مجتمع الأنمي" },
      { property: "og:description", content: "استكشف الألعاب والغرف التعليمية والأنمي في OTAKA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Sans+JP:wght@500;700&family=Space+Grotesk:wght@500;600;700&display=swap"
      }
    ]
  })
});
const $$splitComponentImporter$2 = () => import("./auth-DYTU0GSz.mjs");
const Route$2 = createFileRoute()({
  beforeLoad: () => {
    throw redirect({
      to: "/dashboard",
      replace: true
    });
  },
  head: () => ({
    meta: [{
      title: "OTAKA — تسجيل الدخول"
    }, {
      name: "description",
      content: "سجّل الدخول أو أنشئ حسابك للانضمام إلى مجتمع OTAKA."
    }, {
      property: "og:title",
      content: "OTAKA — تسجيل الدخول"
    }, {
      property: "og:description",
      content: "حساب واحد لاستكشاف مجتمع OTAKA."
    }, {
      property: "og:type",
      content: "website"
    }, {
      name: "twitter:card",
      content: "summary"
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
const $$splitComponentImporter$1 = () => import("./dashboard-CMyveLcb.mjs");
const VALID_SECTIONS = ["messages", "square", "games", "anime", "profile"];
const Route$1 = createFileRoute()({
  validateSearch: (search) => {
    const raw = typeof search.section === "string" ? search.section : void 0;
    return VALID_SECTIONS.includes(raw) ? {
      section: raw
    } : {};
  },
  head: () => ({
    meta: [{
      title: "OTAKA — لوحة التحكم"
    }, {
      name: "description",
      content: "لوحة تحكم مجتمع OTAKA للأنمي والمانجا."
    }, {
      property: "og:title",
      content: "OTAKA — لوحة التحكم"
    }, {
      property: "og:description",
      content: "الساحة والألعاب والأنمي والملف الشخصي في OTAKA."
    }, {
      property: "og:type",
      content: "website"
    }, {
      name: "twitter:card",
      content: "summary"
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const $$splitComponentImporter = () => import("./room._id-BGEXeEPp.mjs");
const Route = createFileRoute()({
  head: () => ({
    meta: [{
      title: "OTAKA — الغرفة"
    }, {
      name: "description",
      content: "غرفة من ساحة OTAKA."
    }, {
      property: "og:title",
      content: "OTAKA — الغرف التعليمية"
    }, {
      property: "og:description",
      content: "استكشف محتوى الغرف التعليمية في ساحة OTAKA."
    }, {
      property: "og:type",
      content: "website"
    }, {
      name: "twitter:card",
      content: "summary"
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter, "component")
});
const IndexRoute = Route$3.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$4
});
const AuthRoute = Route$2.update({
  id: "/auth",
  path: "/auth",
  getParentRoute: () => Route$4
});
const DashboardRoute = Route$1.update({
  id: "/dashboard",
  path: "/dashboard",
  getParentRoute: () => Route$4
});
const RoomIdRoute = Route.update({
  id: "/room/$id",
  path: "/room/$id",
  getParentRoute: () => Route$4
});
const rootRouteChildren = {
  IndexRoute,
  AuthRoute,
  DashboardRoute,
  RoomIdRoute
};
const routeTree = Route$4._addFileChildren(rootRouteChildren)._addFileTypes();
const getRouter = () => {
  const queryClient = new QueryClient();
  const router2 = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0
  });
  return router2;
};
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  BrandLogo as B,
  Route as R,
  router as r
};
