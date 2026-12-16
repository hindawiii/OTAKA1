export type ErrorPageLocale = "ar" | "en";
export type ErrorPageTheme = "dark" | "light";

export type RenderErrorPageOptions = {
  locale?: ErrorPageLocale;
  theme?: ErrorPageTheme;
};

const ERROR_COPY: Record<
  ErrorPageLocale,
  {
    title: string;
    heading: string;
    description: string;
    tryAgain: string;
    goHome: string;
  }
> = {
  ar: {
    title: "OTAKA — تعذّر تحميل الصفحة",
    heading: "تعذّر تحميل هذه الصفحة",
    description: "حدث خلل غير متوقع من جانبنا. يمكنك إعادة المحاولة أو العودة للرئيسية.",
    tryAgain: "إعادة المحاولة",
    goHome: "العودة للرئيسية",
  },
  en: {
    title: "OTAKA — This page didn't load",
    heading: "This page didn't load",
    description: "Something went wrong on our end. You can try refreshing or head back home.",
    tryAgain: "Try again",
    goHome: "Go home",
  },
};

function readCookieValue(cookieHeader: string | null, keys: string[]): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex <= 0) continue;
    const name = part.slice(0, eqIndex).trim();
    if (!keys.includes(name)) continue;
    try {
      return decodeURIComponent(part.slice(eqIndex + 1).trim());
    } catch {
      return part.slice(eqIndex + 1).trim();
    }
  }
  return null;
}

export function normalizeServerLocale(value: unknown): ErrorPageLocale | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().toLowerCase();
  if (cleaned === "en" || cleaned.startsWith("en-") || cleaned.startsWith("en_")) return "en";
  if (cleaned === "ar" || cleaned.startsWith("ar-") || cleaned.startsWith("ar_")) return "ar";
  return null;
}

export function detectServerRequestLocale(
  request?: Request | null,
  explicitLocale?: unknown,
): ErrorPageLocale {
  const fromExplicit = normalizeServerLocale(explicitLocale);
  if (fromExplicit) return fromExplicit;

  if (request) {
    try {
      const url = new URL(request.url);
      const fromQuery =
        normalizeServerLocale(url.searchParams.get("locale")) ??
        normalizeServerLocale(url.searchParams.get("lang"));
      if (fromQuery) return fromQuery;
    } catch {
      /* ignore invalid URL */
    }

    const fromCookie = normalizeServerLocale(
      readCookieValue(request.headers.get("cookie"), ["otk:lang", "otk_lang"]),
    );
    if (fromCookie) return fromCookie;

    const acceptLang = request.headers.get("accept-language")?.toLowerCase() ?? "";
    if (acceptLang) {
      const arPos = acceptLang.search(/\bar\b/);
      const enPos = acceptLang.search(/\ben\b/);
      if (enPos !== -1 && (arPos === -1 || enPos < arPos)) {
        return "en";
      }
      if (arPos !== -1) {
        return "ar";
      }
    }
  }

  return "ar";
}

export function detectServerRequestTheme(request?: Request | null): ErrorPageTheme {
  if (request) {
    try {
      const url = new URL(request.url);
      const qTheme = url.searchParams.get("theme")?.trim().toLowerCase();
      if (qTheme === "light" || qTheme === "dark") return qTheme;
    } catch {
      /* ignore invalid URL */
    }

    const cTheme = readCookieValue(request.headers.get("cookie"), ["otk:theme", "otk_theme"])
      ?.trim()
      .toLowerCase();
    if (cTheme === "light" || cTheme === "dark") return cTheme;
  }

  return "dark";
}

export function renderErrorPage(options?: RenderErrorPageOptions): string {
  const locale: ErrorPageLocale = options?.locale === "en" ? "en" : "ar";
  const theme: ErrorPageTheme = options?.theme === "light" ? "light" : "dark";
  const dir = locale === "en" ? "ltr" : "rtl";
  const copy = ERROR_COPY[locale];

  const serializedCopy = JSON.stringify(ERROR_COPY);

  return `<!doctype html>
<html lang="${locale}" dir="${dir}" data-theme="${theme}">
  <head>
    <meta charset="utf-8" />
    <title>${copy.title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      :root,
      :root[data-theme="dark"] {
        color-scheme: dark;
        --err-bg: #090c18;
        --err-card: #11162a;
        --err-border: rgba(255, 255, 255, 0.12);
        --err-text: #f1f5f9;
        --err-muted: #94a3b8;
        --err-primary-bg: #22d3ee;
        --err-primary-text: #08121a;
        --err-secondary-bg: rgba(255, 255, 255, 0.06);
        --err-secondary-border: rgba(255, 255, 255, 0.16);
      }
      :root[data-theme="light"] {
        color-scheme: light;
        --err-bg: #faf6ee;
        --err-card: #ffffff;
        --err-border: rgba(15, 23, 42, 0.1);
        --err-text: #0f172a;
        --err-muted: #475569;
        --err-primary-bg: #0891b2;
        --err-primary-text: #ffffff;
        --err-secondary-bg: #f8fafc;
        --err-secondary-border: rgba(15, 23, 42, 0.16);
      }
      * { box-sizing: border-box; }
      body {
        font-family: "IBM Plex Sans Arabic", "Inter", system-ui, -apple-system, sans-serif;
        font-size: 0.9375rem;
        line-height: 1.6;
        background: var(--err-bg);
        color: var(--err-text);
        display: grid;
        place-items: center;
        min-height: 100vh;
        margin: 0;
        padding: 1.5rem;
      }
      .card {
        max-width: 28rem;
        width: 100%;
        text-align: center;
        padding: 2rem 1.5rem;
        background: var(--err-card);
        border: 1px solid var(--err-border);
        border-radius: 1rem;
      }
      .badge {
        display: inline-block;
        margin-block-end: 0.75rem;
        padding: 0.25rem 0.65rem;
        border-radius: 999px;
        font-family: "Plus Jakarta Sans", "Inter", system-ui, sans-serif;
        font-size: 0.8125rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--err-border);
        color: var(--err-muted);
      }
      h1 {
        font-family: "Readex Pro", "Plus Jakarta Sans", "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif;
        font-size: 1.375rem;
        font-weight: 700;
        line-height: 1.3;
        margin: 0 0 0.5rem;
      }
      p {
        color: var(--err-muted);
        margin: 0 0 1.5rem;
      }
      .actions {
        display: flex;
        gap: 0.625rem;
        justify-content: center;
        flex-wrap: wrap;
      }
      a, button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 2.75rem;
        padding: 0.5rem 1.125rem;
        border-radius: 0.625rem;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
        text-decoration: none;
        border: 1px solid transparent;
      }
      .primary {
        background: var(--err-primary-bg);
        color: var(--err-primary-text);
      }
      .secondary {
        background: var(--err-secondary-bg);
        color: var(--err-text);
        border-color: var(--err-secondary-border);
      }
    </style>
    <script>
      (function () {
        try {
          var t = localStorage.getItem("otk:theme");
          if (t === "light" || t === "dark") {
            document.documentElement.dataset.theme = t;
          }
          var l = localStorage.getItem("otk:lang");
          if (l === "en" || l === "ar") {
            document.documentElement.lang = l;
            document.documentElement.dir = l === "en" ? "ltr" : "rtl";
          }
        } catch (e) {}
      })();
    </script>
  </head>
  <body>
    <main class="card">
      <span class="badge" dir="ltr">500</span>
      <h1 data-err-heading>${copy.heading}</h1>
      <p data-err-desc>${copy.description}</p>
      <div class="actions">
        <button type="button" class="primary" data-err-retry onclick="location.reload()">${copy.tryAgain}</button>
        <a class="secondary" data-err-home href="/">${copy.goHome}</a>
      </div>
    </main>
    <script>
      (function () {
        try {
          var lang = localStorage.getItem("otk:lang");
          if (lang !== "en" && lang !== "ar") return;
          var dict = ${serializedCopy};
          var c = dict[lang];
          if (!c) return;
          document.title = c.title;
          var h = document.querySelector("[data-err-heading]");
          var p = document.querySelector("[data-err-desc]");
          var r = document.querySelector("[data-err-retry]");
          var g = document.querySelector("[data-err-home]");
          if (h) h.textContent = c.heading;
          if (p) p.textContent = c.description;
          if (r) r.textContent = c.tryAgain;
          if (g) g.textContent = c.goHome;
        } catch (e) {}
      })();
    </script>
  </body>
</html>`;
}
