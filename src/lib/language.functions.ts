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

const KIND_INSTRUCTION: Record<Kind, string> = {
  word: "single vocabulary words with their meaning in Arabic",
  sentence: "short useful everyday sentences (5-10 words) with Arabic meaning",
  grammar: "a compact grammar rule with a clear Arabic explanation and one native example",
  example: "practical example phrases with Arabic meaning",
};

const MISSING_KEY_MSG =
  "خدمة الذكاء الاصطناعي غير مفعّلة حالياً. يرجى ضبط مفتاح GEMINI_API_KEY في Settings > Secrets.";

export const generateLanguageContent = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const i = input as { lang?: string; kind?: string; level?: string; count?: number };
    const lang = (i.lang === "jp" || i.lang === "en" || i.lang === "ar" ? i.lang : "en") as Lang;
    const kind = (
      ["word", "sentence", "grammar", "example"].includes(i.kind || "") ? i.kind : "word"
    ) as Kind;
    const level = (
      ["beginner", "intermediate", "advanced"].includes(i.level || "") ? i.level : "beginner"
    ) as Level;
    const count = Math.min(Math.max(Number(i.count) || 6, 1), 10);
    return { lang, kind, level, count };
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
      return { items: [] as GenItem[], error: MISSING_KEY_MSG };
    }

    const langName = LANG_NAME[data.lang];
    const needsTranslit = data.lang === "jp";

    try {
      const response = await generateWithModelFallback(ai, (model) => ({
        model,
        contents: `Generate ${data.count} distinct ${data.level} ${langName} ${KIND_INSTRUCTION[data.kind]}.`,
        config: {
          systemInstruction: `You are a ${langName} language teacher for Arabic speakers. Every meaning and note MUST be in clear Arabic with no emojis. ${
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
                meaning: { type: GeminiType.STRING, description: "Concise Arabic translation." },
                example: {
                  type: GeminiType.STRING,
                  description: `Short natural example in ${langName}.`,
                },
                note: {
                  type: GeminiType.STRING,
                  description: "Optional short usage note in Arabic.",
                },
              },
              required: ["native", "meaning"],
            },
          },
        },
      }));

      const raw = (response.text ?? "[]").trim();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return { items: [] as GenItem[], error: "لم يتم توليد محتوى صالح" };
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
        return { items: [] as GenItem[], error: "لم يتم توليد محتوى صالح" };
      }
      return { items };
    } catch (err) {
      return { items: [] as GenItem[], error: formatGeminiError(err) };
    }
  });

export const askLanguageCoach = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const i = (input || {}) as { lang?: string; question?: string };
    const lang = (i.lang === "jp" || i.lang === "en" || i.lang === "ar" ? i.lang : "jp") as Lang;
    const question = typeof i.question === "string" ? i.question.trim().slice(0, 300) : "";
    if (!question) {
      throw new Error("question required");
    }
    return { lang, question };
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
      return { reply: null as CoachReply | null, error: MISSING_KEY_MSG };
    }

    const langName = LANG_NAME[data.lang];
    try {
      const response = await generateWithModelFallback(ai, (model) => ({
        model,
        contents: data.question,
        config: {
          systemInstruction: `You are a concise ${langName} language tutor answering an Arabic-speaking learner. Answer clearly in Arabic, avoid emojis, and include one helpful native example in ${langName}.`,
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: GeminiThinkingLevel.LOW },
          responseSchema: {
            type: GeminiType.OBJECT,
            properties: {
              answer: {
                type: GeminiType.STRING,
                description: "Clear, concise Arabic explanation (2-4 sentences).",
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
                description: "Optional quick learning tip in Arabic.",
              },
            },
            required: ["answer"],
          },
        },
      }));

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw) as Partial<CoachReply>;
      if (!parsed || typeof parsed.answer !== "string" || !parsed.answer.trim()) {
        return { reply: null as CoachReply | null, error: "تعذر الحصول على إجابة صالحة" };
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
      return { reply: null as CoachReply | null, error: formatGeminiError(err) };
    }
  });
