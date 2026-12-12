import { createServerFn } from "@tanstack/react-start";

type TranslateInput = { text: string; target?: string };

export type AnimeRecommendation = {
  title: string;
  mediaType: "anime" | "manga";
  reason: string;
  tags: string[];
};

const MISSING_KEY_MSG =
  "خدمة الذكاء الاصطناعي غير مفعّلة حالياً. يرجى ضبط مفتاح GEMINI_API_KEY في Settings > Secrets.";

export const translateText = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const i = input as TranslateInput;
    if (!i || typeof i.text !== "string" || !i.text.trim()) {
      throw new Error("text required");
    }
    return { text: i.text.trim(), target: i.target || "ar" };
  })
  .handler(async ({ data }) => {
    const { getGeminiClient, GeminiThinkingLevel, generateWithModelFallback, formatGeminiError } =
      await import("./gemini.server");

    const ai = getGeminiClient();
    if (!ai) {
      return { translated: data.text, note: MISSING_KEY_MSG };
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
        return { translated: data.text, note: "لم يرجع النموذج ترجمة صالحة" };
      }
      return { translated };
    } catch (err) {
      const msg = formatGeminiError(err);
      return { translated: data.text, note: msg, error: msg };
    }
  });

export const recommendAnimeManga = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const i = (input || {}) as { trackedTitles?: unknown; preference?: unknown };
    const trackedTitles = Array.isArray(i.trackedTitles)
      ? i.trackedTitles
          .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
          .slice(0, 15)
      : [];
    const preference = typeof i.preference === "string" ? i.preference.trim().slice(0, 200) : "";
    return { trackedTitles, preference };
  })
  .handler(async ({ data }) => {
    const {
      getGeminiClient,
      GeminiThinkingLevel,
      GeminiType,
      generateWithModelFallback,
      formatGeminiError,
    } = await import("./gemini.server");

    const ai = getGeminiClient();
    if (!ai) {
      return { items: [] as AnimeRecommendation[], error: MISSING_KEY_MSG };
    }

    const trackedText = data.trackedTitles.length
      ? `The user already tracks these titles (do NOT repeat them): ${data.trackedTitles.join(", ")}.`
      : "The user has no tracked titles yet.";
    const prefText = data.preference
      ? `User preference or mood: ${data.preference}.`
      : "Pick balanced, widely acclaimed anime and manga across varied genres.";

    try {
      const response = await generateWithModelFallback(ai, (model) => ({
        model,
        contents: `${trackedText}\n${prefText}\nSuggest 4 distinct anime or manga titles that fit well.`,
        config: {
          systemInstruction:
            "You are an expert anime and manga curator for Arabic-speaking fans. Keep titles in their well-known official English/Romaji name, write all reasons and genre tags in clear Modern Standard Arabic, and never invent fake URLs or ratings.",
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: GeminiThinkingLevel.LOW },
          responseSchema: {
            type: GeminiType.ARRAY,
            items: {
              type: GeminiType.OBJECT,
              properties: {
                title: { type: GeminiType.STRING, description: "Official anime or manga title." },
                mediaType: { type: GeminiType.STRING, description: "Either anime or manga." },
                reason: {
                  type: GeminiType.STRING,
                  description: "Brief reason in Arabic why this fits.",
                },
                tags: {
                  type: GeminiType.ARRAY,
                  items: { type: GeminiType.STRING },
                  description: "2 to 3 concise Arabic genre tags.",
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
        return { items: [] as AnimeRecommendation[], error: "لم يتم استلام توصيات صالحة" };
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
        return { items: [] as AnimeRecommendation[], error: "لم يتم توليد توصيات مطابقة حالياً" };
      }
      return { items };
    } catch (err) {
      return { items: [] as AnimeRecommendation[], error: formatGeminiError(err) };
    }
  });
