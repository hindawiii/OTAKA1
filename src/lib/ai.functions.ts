import { createServerFn } from "@tanstack/react-start";

type TranslateInput = { text: string; target?: string; locale?: "ar" | "en" };

export type AnimeRecommendation = {
  title: string;
  mediaType: "anime" | "manga";
  reason: string;
  tags: string[];
};

const MAX_TRANSLATE_LENGTH = 4000;
const MISSING_KEY_MSG_AR = "خدمة الذكاء الاصطناعي غير مفعّلة حالياً. يرجى المحاولة لاحقاً.";
const MISSING_KEY_MSG_EN = "AI service is currently unavailable. Please try again later.";

export const translateText = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const i = input as TranslateInput;
    if (!i || typeof i.text !== "string" || !i.text.trim()) {
      throw new Error("text required");
    }
    const target = i.target || "ar";
    const locale: "ar" | "en" =
      i.locale === "en" || i.locale === "ar"
        ? i.locale
        : target.toLowerCase().startsWith("en")
          ? "en"
          : "ar";
    const trimmed = i.text.trim();
    if (trimmed.length > MAX_TRANSLATE_LENGTH) {
      throw new Error(
        locale === "en"
          ? `Text exceeds maximum length of ${MAX_TRANSLATE_LENGTH} characters.`
          : `النص يتجاوز الحد الأقصى المسموح (${MAX_TRANSLATE_LENGTH} حرف).`,
      );
    }
    return { text: trimmed, target, locale };
  })
  .handler(async ({ data }) => {
    const [
      { getGeminiClient, GeminiThinkingLevel, generateWithModelFallback, formatGeminiError },
      { RATE_LIMIT_POLICIES, formatRateLimitMessage, getServerFnClientIp, sharedRateLimiter },
    ] = await Promise.all([import("./gemini.server"), import("./rate-limit.server")]);
    const isEn = data.locale === "en";
    const clientIp = await getServerFnClientIp();
    const rate = sharedRateLimiter.consume(RATE_LIMIT_POLICIES.ai, clientIp);
    if (!rate.allowed) {
      const rateMsg = formatRateLimitMessage(data.locale, rate.retryAfterSec);
      return { translated: data.text, note: rateMsg, error: rateMsg };
    }

    const ai = getGeminiClient();
    if (!ai) {
      return {
        translated: data.text,
        note: isEn ? MISSING_KEY_MSG_EN : MISSING_KEY_MSG_AR,
      };
    }

    try {
      const targetLang = data.target === "ar" ? "Arabic" : data.target;
      const response = await generateWithModelFallback(ai, (model) => ({
        model,
        contents: data.text,
        config: {
          systemInstruction: `Translate the user's text naturally into ${targetLang}. Return ONLY the translated text with no quotes, markdown, or extra notes.`,
          thinkingConfig: { thinkingLevel: GeminiThinkingLevel.LOW },
        },
      }));
      const translated = response.text?.trim();
      if (!translated) {
        return {
          translated: data.text,
          note: isEn
            ? "The model did not return a valid translation."
            : "لم يرجع النموذج ترجمة صالحة.",
        };
      }
      return { translated };
    } catch (err) {
      const msg = formatGeminiError(err, data.locale);
      return { translated: data.text, note: msg, error: msg };
    }
  });

export type TasteSignalInput = {
  title: string;
  status: "watching" | "planned" | "completed" | "dropped";
  score: number | null;
  type?: "ANIME" | "MANGA";
};

export const recommendAnimeManga = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const i = (input || {}) as {
      trackedTitles?: unknown;
      tasteSignals?: unknown;
      excludeTitles?: unknown;
      preference?: unknown;
      locale?: unknown;
    };
    const trackedTitles = Array.isArray(i.trackedTitles)
      ? i.trackedTitles
          .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
          .slice(0, 25)
      : [];
    const excludeTitles = Array.isArray(i.excludeTitles)
      ? i.excludeTitles
          .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
          .slice(0, 12)
      : [];
    const tasteSignals: TasteSignalInput[] = Array.isArray(i.tasteSignals)
      ? i.tasteSignals
          .filter(
            (s): s is TasteSignalInput =>
              Boolean(s) &&
              typeof s === "object" &&
              typeof (s as TasteSignalInput).title === "string" &&
              (s as TasteSignalInput).title.trim().length > 0,
          )
          .slice(0, 15)
          .map((s) => ({
            title: s.title.trim().slice(0, 100),
            status:
              s.status === "watching" ||
              s.status === "completed" ||
              s.status === "dropped" ||
              s.status === "planned"
                ? s.status
                : "planned",
            score:
              typeof s.score === "number" && Number.isFinite(s.score)
                ? Math.min(10, Math.max(1, Math.round(s.score)))
                : null,
            type: s.type === "MANGA" ? "MANGA" : "ANIME",
          }))
      : [];
    const preference = typeof i.preference === "string" ? i.preference.trim().slice(0, 200) : "";
    const locale: "ar" | "en" = i.locale === "en" ? "en" : "ar";
    return { trackedTitles, tasteSignals, excludeTitles, preference, locale };
  })
  .handler(async ({ data }) => {
    const isEn = data.locale === "en";
    const [
      {
        getGeminiClient,
        GeminiThinkingLevel,
        GeminiType,
        generateWithModelFallback,
        formatGeminiError,
      },
      { RATE_LIMIT_POLICIES, formatRateLimitMessage, getServerFnClientIp, sharedRateLimiter },
    ] = await Promise.all([import("./gemini.server"), import("./rate-limit.server")]);

    const clientIp = await getServerFnClientIp();
    const rate = sharedRateLimiter.consume(RATE_LIMIT_POLICIES.ai, clientIp);
    if (!rate.allowed) {
      return {
        items: [] as AnimeRecommendation[],
        error: formatRateLimitMessage(data.locale, rate.retryAfterSec),
      };
    }

    const ai = getGeminiClient();
    if (!ai) {
      return {
        items: [] as AnimeRecommendation[],
        error: isEn ? MISSING_KEY_MSG_EN : MISSING_KEY_MSG_AR,
      };
    }

    const favorites = data.tasteSignals
      .filter(
        (s) =>
          (s.score !== null && s.score >= 8) || s.status === "completed" || s.status === "watching",
      )
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, 6)
      .map((s) => `${s.title}${s.score ? ` (${s.score}/10)` : ""} [${s.status}]`);

    const avoided = data.tasteSignals
      .filter((s) => s.status === "dropped" || (s.score !== null && s.score <= 5))
      .slice(0, 5)
      .map((s) => `${s.title}${s.score ? ` (${s.score}/10)` : ""} [${s.status}]`);

    const excludedAll = Array.from(new Set([...data.trackedTitles, ...data.excludeTitles]));
    const trackedText = excludedAll.length
      ? `Titles to NEVER suggest again (tracked or already shown): ${excludedAll.join(", ")}.`
      : "The user has no tracked titles yet.";
    const anchorsText = favorites.length
      ? `Strong taste anchors the user enjoys: ${favorites.join("; ")}.`
      : "";
    const avoidText = avoided.length
      ? `Patterns/titles the user dropped or rated low (steer clear of similar flaws): ${avoided.join("; ")}.`
      : "";
    const prefText = data.preference
      ? `Requested mood or preference: ${data.preference}.`
      : "Pick balanced, high-impact anime or manga tailored to the user's taste anchors.";

    try {
      const response = await generateWithModelFallback(ai, (model) => ({
        model,
        contents: [
          trackedText,
          anchorsText,
          avoidText,
          prefText,
          "Suggest 4 distinct anime or manga titles that fit well.",
        ]
          .filter(Boolean)
          .join("\n"),
        config: {
          systemInstruction: isEn
            ? "You are an expert anime and manga curator. Always output each title using its exact canonical AniList English or Romaji title (no extra subtitles or years) so metadata lookup succeeds. Write concise, specific reasons (1-2 sentences) explicitly referencing the user's favorite titles or requested mood when relevant, plus 2-3 English genre tags. Never repeat excluded titles or invent fake URLs."
            : "You are an expert anime and manga curator for Arabic-speaking fans. Always output each title using its exact canonical AniList English or Romaji title (no extra subtitles or years) so metadata lookup succeeds. Write concise, concrete reasons (1-2 sentences) in clear Modern Standard Arabic that explicitly connect the pick to the user's liked titles/ratings or requested mood, plus 2-3 Arabic genre tags. Never repeat excluded titles or invent fake URLs.",
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: GeminiThinkingLevel.LOW },
          responseSchema: {
            type: GeminiType.ARRAY,
            items: {
              type: GeminiType.OBJECT,
              properties: {
                title: {
                  type: GeminiType.STRING,
                  description: "Exact canonical AniList English or Romaji title.",
                },
                mediaType: { type: GeminiType.STRING, description: "Either anime or manga." },
                reason: {
                  type: GeminiType.STRING,
                  description: isEn
                    ? "Concrete 1-2 sentence reason in English linking to user's taste or mood."
                    : "Concrete 1-2 sentence reason in Arabic linking to user's taste or mood.",
                },
                tags: {
                  type: GeminiType.ARRAY,
                  items: { type: GeminiType.STRING },
                  description: isEn
                    ? "2 to 3 concise English genre tags."
                    : "2 to 3 concise Arabic genre tags.",
                },
              },
              required: ["title", "mediaType", "reason", "tags"],
            },
          },
        },
      }));

      const raw = (response.text ?? "[]").trim();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return {
          items: [] as AnimeRecommendation[],
          error: isEn ? "No valid recommendations received" : "لم يتم استلام توصيات صالحة",
        };
      }

      const items: AnimeRecommendation[] = parsed
        .filter(
          (x) =>
            x &&
            typeof x === "object" &&
            typeof x.title === "string" &&
            typeof x.reason === "string",
        )
        .slice(0, 4)
        .map((x) => ({
          title: String(x.title).trim(),
          mediaType: String(x.mediaType).toLowerCase() === "manga" ? "manga" : "anime",
          reason: String(x.reason).trim(),
          tags: Array.isArray(x.tags)
            ? x.tags.filter((t: unknown): t is string => typeof t === "string").slice(0, 3)
            : [],
        }));

      if (!items.length) {
        return {
          items: [] as AnimeRecommendation[],
          error: isEn
            ? "No matching recommendations generated"
            : "لم يتم توليد توصيات مطابقة حالياً",
        };
      }
      return { items };
    } catch (err) {
      return { items: [] as AnimeRecommendation[], error: formatGeminiError(err, data.locale) };
    }
  });
