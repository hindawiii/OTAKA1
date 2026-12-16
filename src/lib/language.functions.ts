import { createServerFn } from "@tanstack/react-start";

type Lang = "jp" | "en" | "ar";
type Kind = "word" | "sentence" | "grammar" | "example";
type Level = "beginner" | "intermediate" | "advanced";

export type GenItem = {
  native: string;
  translit?: string;
  meaning: string;
  example?: string;
  note?: string;
};

export type CoachReply = {
  answer: string;
  example?: string;
  translit?: string;
  tip?: string;
};

const LANG_NAME: Record<Lang, string> = {
  jp: "Japanese",
  en: "English",
  ar: "Modern Standard Arabic",
};

const KIND_INSTRUCTION: Record<"ar" | "en", Record<Kind, string>> = {
  ar: {
    word: "single vocabulary words with their meaning in Arabic",
    sentence: "short useful everyday sentences (5-10 words) with Arabic meaning",
    grammar: "a compact grammar rule with a clear Arabic explanation and one native example",
    example: "practical example phrases with Arabic meaning",
  },
  en: {
    word: "single vocabulary words with their clear meaning in English",
    sentence: "short useful everyday sentences (5-10 words) with brief English meaning",
    grammar: "a compact grammar rule with a clear English explanation and one native example",
    example: "practical example phrases with clear English meaning",
  },
};

const MISSING_KEY_MSG: Record<"ar" | "en", string> = {
  ar: "خدمة الذكاء الاصطناعي غير مفعّلة حالياً. يرجى ضبط مفتاح GEMINI_API_KEY في Settings > Secrets.",
  en: "AI service is currently unavailable. Please configure GEMINI_API_KEY in Settings > Secrets.",
};

export const generateLanguageContent = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const i = input as {
      lang?: string;
      kind?: string;
      level?: string;
      count?: number;
      locale?: string;
    };
    const lang = (i.lang === "jp" || i.lang === "en" || i.lang === "ar" ? i.lang : "en") as Lang;
    const kind = (
      ["word", "sentence", "grammar", "example"].includes(i.kind || "") ? i.kind : "word"
    ) as Kind;
    const level = (
      ["beginner", "intermediate", "advanced"].includes(i.level || "") ? i.level : "beginner"
    ) as Level;
    const count = Math.min(Math.max(Number(i.count) || 6, 1), 10);
    const locale = (i.locale === "en" ? "en" : "ar") as "ar" | "en";
    return { lang, kind, level, count, locale };
  })
  .handler(async ({ data }) => {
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
    const rate = sharedRateLimiter.consume(RATE_LIMIT_POLICIES.language, clientIp);
    if (!rate.allowed) {
      return {
        items: [] as GenItem[],
        error: formatRateLimitMessage(data.locale, rate.retryAfterSec),
      };
    }

    const ai = getGeminiClient();
    if (!ai) {
      return { items: [] as GenItem[], error: MISSING_KEY_MSG[data.locale] };
    }

    const langName = LANG_NAME[data.lang];
    const needsTranslit = data.lang === "jp";
    const uiLangName = data.locale === "en" ? "English" : "Arabic";

    try {
      const response = await generateWithModelFallback(ai, (model) => ({
        model,
        contents: `Generate ${data.count} distinct ${data.level} ${langName} ${KIND_INSTRUCTION[data.locale][data.kind]}.`,
        config: {
          systemInstruction: `You are a ${langName} language teacher for ${uiLangName} speakers. Every meaning and note MUST be in clear ${uiLangName} with no emojis. ${
            needsTranslit ? "Include romaji in translit." : "Leave translit empty."
          }`,
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: GeminiThinkingLevel.LOW },
          responseSchema: {
            type: GeminiType.ARRAY,
            items: {
              type: GeminiType.OBJECT,
              properties: {
                native: {
                  type: GeminiType.STRING,
                  description: `Target phrase or word in ${langName}.`,
                },
                translit: {
                  type: GeminiType.STRING,
                  description: "Romaji reading if Japanese, otherwise empty string.",
                },
                meaning: {
                  type: GeminiType.STRING,
                  description: `Concise ${uiLangName} translation or definition.`,
                },
                example: {
                  type: GeminiType.STRING,
                  description: `Short natural example in ${langName}.`,
                },
                note: {
                  type: GeminiType.STRING,
                  description: `Optional short usage note in ${uiLangName}.`,
                },
              },
              required: ["native", "meaning"],
            },
          },
        },
      }));

      const invalidMsg =
        data.locale === "en" ? "Could not generate valid exercises" : "لم يتم توليد محتوى صالح";
      const raw = (response.text ?? "[]").trim();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return { items: [] as GenItem[], error: invalidMsg };
      }

      const items: GenItem[] = parsed
        .filter(
          (x) =>
            x &&
            typeof x === "object" &&
            typeof x.native === "string" &&
            typeof x.meaning === "string",
        )
        .map((x) => ({
          native: String(x.native).trim(),
          translit: x.translit && String(x.translit).trim() ? String(x.translit).trim() : undefined,
          meaning: String(x.meaning).trim(),
          example: x.example && String(x.example).trim() ? String(x.example).trim() : undefined,
          note: x.note && String(x.note).trim() ? String(x.note).trim() : undefined,
        }));

      if (!items.length) {
        return { items: [] as GenItem[], error: invalidMsg };
      }
      return { items };
    } catch (err) {
      return { items: [] as GenItem[], error: formatGeminiError(err, data.locale) };
    }
  });

export const askLanguageCoach = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const i = (input || {}) as { lang?: string; question?: string; locale?: string };
    const lang = (i.lang === "jp" || i.lang === "en" || i.lang === "ar" ? i.lang : "jp") as Lang;
    const question = typeof i.question === "string" ? i.question.trim().slice(0, 300) : "";
    if (!question) {
      throw new Error("question required");
    }
    const locale = (i.locale === "en" ? "en" : "ar") as "ar" | "en";
    return { lang, question, locale };
  })
  .handler(async ({ data }) => {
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
    const rate = sharedRateLimiter.consume(RATE_LIMIT_POLICIES.language, clientIp);
    if (!rate.allowed) {
      return {
        reply: null as CoachReply | null,
        error: formatRateLimitMessage(data.locale, rate.retryAfterSec),
      };
    }

    const ai = getGeminiClient();
    if (!ai) {
      return { reply: null as CoachReply | null, error: MISSING_KEY_MSG[data.locale] };
    }

    const langName = LANG_NAME[data.lang];
    const uiLangName = data.locale === "en" ? "English" : "Arabic";
    try {
      const response = await generateWithModelFallback(ai, (model) => ({
        model,
        contents: data.question,
        config: {
          systemInstruction: `You are a concise ${langName} language tutor answering an ${uiLangName}-speaking learner. Answer clearly in ${uiLangName}, avoid emojis, and include one helpful native example in ${langName}.`,
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: GeminiThinkingLevel.LOW },
          responseSchema: {
            type: GeminiType.OBJECT,
            properties: {
              answer: {
                type: GeminiType.STRING,
                description: `Clear, concise ${uiLangName} explanation (2-4 sentences).`,
              },
              example: {
                type: GeminiType.STRING,
                description: `One natural example sentence in ${langName}.`,
              },
              translit: {
                type: GeminiType.STRING,
                description: "Romaji if Japanese, otherwise empty string.",
              },
              tip: {
                type: GeminiType.STRING,
                description: `Optional quick learning tip in ${uiLangName}.`,
              },
            },
            required: ["answer"],
          },
        },
      }));

      const invalidCoachMsg =
        data.locale === "en" ? "Could not receive a valid answer" : "تعذر الحصول على إجابة صالحة";
      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw) as Partial<CoachReply>;
      if (!parsed || typeof parsed.answer !== "string" || !parsed.answer.trim()) {
        return { reply: null as CoachReply | null, error: invalidCoachMsg };
      }

      return {
        reply: {
          answer: parsed.answer.trim(),
          example: parsed.example?.trim() || undefined,
          translit: parsed.translit?.trim() || undefined,
          tip: parsed.tip?.trim() || undefined,
        },
      };
    } catch (err) {
      return { reply: null as CoachReply | null, error: formatGeminiError(err, data.locale) };
    }
  });
