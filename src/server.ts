import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import {
  detectServerRequestLocale,
  detectServerRequestTheme,
  renderErrorPage,
} from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m as { default?: ServerEntry }).default ?? (m as unknown as ServerEntry),
    );
  }
  return serverEntryPromise;
}

function brandedErrorResponse(request?: Request): Response {
  const locale = detectServerRequestLocale(request);
  const theme = detectServerRequestTheme(request);
  return new Response(renderErrorPage({ locale, theme }), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isCatastrophicSsrErrorBody(body: string, responseStatus: number): boolean {
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return false;
  }

  if (!payload || Array.isArray(payload) || typeof payload !== "object") {
    return false;
  }

  const fields = payload as Record<string, unknown>;
  const expectedKeys = new Set(["message", "status", "unhandled"]);
  if (!Object.keys(fields).every((key) => expectedKeys.has(key))) {
    return false;
  }

  return (
    fields.unhandled === true &&
    fields.message === "HTTPError" &&
    (fields.status === undefined || fields.status === responseStatus)
  );
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(
  response: Response,
  request: Request,
): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isCatastrophicSsrErrorBody(body, response.status)) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return brandedErrorResponse(request);
}

function withSecurityHeaders(response: Response, request?: Request): Response {
  const headers = new Headers(response.headers);
  if (!headers.has("X-Content-Type-Options")) {
    headers.set("X-Content-Type-Options", "nosniff");
  }
  if (!headers.has("Referrer-Policy")) {
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  }
  if (!headers.has("Permissions-Policy")) {
    headers.set("Permissions-Policy", "camera=(self), microphone=(self), geolocation=()");
  }
  if (!headers.has("X-DNS-Prefetch-Control")) {
    headers.set("X-DNS-Prefetch-Control", "off");
  }
  if (!headers.has("Cross-Origin-Opener-Policy")) {
    headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  }
  if (request?.url.startsWith("https://") && !headers.has("Strict-Transport-Security")) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const reqUrl = new URL(request.url);
      if (reqUrl.pathname === "/api/link-preview") {
        const { RATE_LIMIT_POLICIES, extractClientIp, formatRateLimitMessage, sharedRateLimiter } =
          await import("./lib/rate-limit.server");
        const clientIp = extractClientIp(request.headers);
        const rate = sharedRateLimiter.consume(RATE_LIMIT_POLICIES.linkPreview, clientIp);
        if (!rate.allowed) {
          const rateLocale = detectServerRequestLocale(request);
          return withSecurityHeaders(
            Response.json(
              {
                error: "rate_limited",
                message: formatRateLimitMessage(rateLocale, rate.retryAfterSec),
              },
              {
                status: 429,
                headers: {
                  "Retry-After": String(rate.retryAfterSec),
                  "X-RateLimit-Limit": String(rate.limit),
                  "X-RateLimit-Remaining": "0",
                },
              },
            ),
            request,
          );
        }

        let targetUrl = reqUrl.searchParams.get("url") ?? "";
        let bodyLocale: unknown;
        if (request.method === "POST") {
          try {
            const body = (await request.json()) as { url?: unknown; locale?: unknown };
            if (typeof body?.url === "string") targetUrl = body.url;
            bodyLocale = body?.locale;
          } catch {
            const errLocale = detectServerRequestLocale(request);
            return withSecurityHeaders(
              Response.json(
                {
                  error: "invalid_json",
                  message: errLocale === "en" ? "Invalid JSON payload." : "صيغة الطلب غير صالحة.",
                },
                { status: 400 },
              ),
              request,
            );
          }
        }
        const locale = detectServerRequestLocale(request, bodyLocale);
        const { resolveLinkPreview } = await import("./lib/link-preview.server");
        const preview = await resolveLinkPreview(targetUrl, locale);
        if (!preview) {
          return withSecurityHeaders(
            Response.json(
              {
                error: "invalid_or_blocked_url",
                message:
                  locale === "en"
                    ? "This link is invalid or blocked for security."
                    : "الرابط غير صالح أو محظور لأسباب أمنية.",
              },
              { status: 400 },
            ),
            request,
          );
        }
        return withSecurityHeaders(
          Response.json(
            { preview },
            {
              status: 200,
              headers: {
                "X-RateLimit-Limit": String(rate.limit),
                "X-RateLimit-Remaining": String(rate.remaining),
              },
            },
          ),
          request,
        );
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const finalResponse = await normalizeCatastrophicSsrResponse(response, request);
      return withSecurityHeaders(finalResponse, request);
    } catch (error) {
      console.error(error);
      return withSecurityHeaders(brandedErrorResponse(request), request);
    }
  },
};
