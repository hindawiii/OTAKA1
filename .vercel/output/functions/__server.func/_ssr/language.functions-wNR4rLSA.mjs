import { c as createServerRpc } from "./createServerRpc-rZbSpCXD.mjs";
import { a as createServerFn } from "./server-C933B1jx.mjs";
import "../_libs/react.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
import "node:stream";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/tanstack__react-router.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "../_libs/isbot.mjs";
const LANG_NAME = {
  jp: "Japanese",
  en: "English",
  ar: "Modern Standard Arabic"
};
const KIND_INSTRUCTION = {
  word: "single vocabulary words with their meaning in Arabic",
  sentence: "short useful everyday sentences (5-10 words) with Arabic meaning",
  grammar: "a compact grammar rule with a clear Arabic explanation and one native example",
  example: "practical example phrases with Arabic meaning"
};
const MISSING_KEY_MSG = "خدمة الذكاء الاصطناعي غير مفعّلة حالياً. يرجى ضبط مفتاح GEMINI_API_KEY في Settings > Secrets.";
const generateLanguageContent_createServerFn_handler = createServerRpc({
  id: "47d5161827df19d2e7e7945d3f873c219ada3fa8c273fc327eaa70d533be911c",
  name: "generateLanguageContent",
  filename: "src/lib/language.functions.ts"
}, (opts) => generateLanguageContent.__executeServer(opts));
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
}).handler(generateLanguageContent_createServerFn_handler, async ({
  data
}) => {
  const {
    getGeminiClient,
    GeminiThinkingLevel,
    GeminiType,
    generateWithModelFallback,
    formatGeminiError
  } = await import("./gemini.server-xdAht6xa.mjs");
  const ai = getGeminiClient();
  if (!ai) {
    return {
      items: [],
      error: MISSING_KEY_MSG
    };
  }
  const langName = LANG_NAME[data.lang];
  const needsTranslit = data.lang === "jp";
  try {
    const response = await generateWithModelFallback(ai, (model) => ({
      model,
      contents: `Generate ${data.count} distinct ${data.level} ${langName} ${KIND_INSTRUCTION[data.kind]}.`,
      config: {
        systemInstruction: `You are a ${langName} language teacher for Arabic speakers. Every meaning and note MUST be in clear Arabic with no emojis. ${needsTranslit ? "Include romaji in translit." : "Leave translit empty."}`,
        responseMimeType: "application/json",
        thinkingConfig: {
          thinkingLevel: GeminiThinkingLevel.LOW
        },
        responseSchema: {
          type: GeminiType.ARRAY,
          items: {
            type: GeminiType.OBJECT,
            properties: {
              native: {
                type: GeminiType.STRING,
                description: `Target phrase or word in ${langName}.`
              },
              translit: {
                type: GeminiType.STRING,
                description: "Romaji reading if Japanese, otherwise empty string."
              },
              meaning: {
                type: GeminiType.STRING,
                description: "Concise Arabic translation."
              },
              example: {
                type: GeminiType.STRING,
                description: `Short natural example in ${langName}.`
              },
              note: {
                type: GeminiType.STRING,
                description: "Optional short usage note in Arabic."
              }
            },
            required: ["native", "meaning"]
          }
        }
      }
    }));
    const raw = (response.text ?? "[]").trim();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        items: [],
        error: "لم يتم توليد محتوى صالح"
      };
    }
    const items = parsed.filter((x) => x && typeof x === "object" && typeof x.native === "string" && typeof x.meaning === "string").map((x) => ({
      native: String(x.native).trim(),
      translit: x.translit && String(x.translit).trim() ? String(x.translit).trim() : void 0,
      meaning: String(x.meaning).trim(),
      example: x.example && String(x.example).trim() ? String(x.example).trim() : void 0,
      note: x.note && String(x.note).trim() ? String(x.note).trim() : void 0
    }));
    if (!items.length) {
      return {
        items: [],
        error: "لم يتم توليد محتوى صالح"
      };
    }
    return {
      items
    };
  } catch (err) {
    return {
      items: [],
      error: formatGeminiError(err)
    };
  }
});
const askLanguageCoach_createServerFn_handler = createServerRpc({
  id: "37f53b39e0e15ee603aed52e3d6ecde9f20283ac2cb45f6ad01b8511f324bdfe",
  name: "askLanguageCoach",
  filename: "src/lib/language.functions.ts"
}, (opts) => askLanguageCoach.__executeServer(opts));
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
}).handler(askLanguageCoach_createServerFn_handler, async ({
  data
}) => {
  const {
    getGeminiClient,
    GeminiThinkingLevel,
    GeminiType,
    generateWithModelFallback,
    formatGeminiError
  } = await import("./gemini.server-xdAht6xa.mjs");
  const ai = getGeminiClient();
  if (!ai) {
    return {
      reply: null,
      error: MISSING_KEY_MSG
    };
  }
  const langName = LANG_NAME[data.lang];
  try {
    const response = await generateWithModelFallback(ai, (model) => ({
      model,
      contents: data.question,
      config: {
        systemInstruction: `You are a concise ${langName} language tutor answering an Arabic-speaking learner. Answer clearly in Arabic, avoid emojis, and include one helpful native example in ${langName}.`,
        responseMimeType: "application/json",
        thinkingConfig: {
          thinkingLevel: GeminiThinkingLevel.LOW
        },
        responseSchema: {
          type: GeminiType.OBJECT,
          properties: {
            answer: {
              type: GeminiType.STRING,
              description: "Clear, concise Arabic explanation (2-4 sentences)."
            },
            example: {
              type: GeminiType.STRING,
              description: `One natural example sentence in ${langName}.`
            },
            translit: {
              type: GeminiType.STRING,
              description: "Romaji if Japanese, otherwise empty string."
            },
            tip: {
              type: GeminiType.STRING,
              description: "Optional quick learning tip in Arabic."
            }
          },
          required: ["answer"]
        }
      }
    }));
    const raw = (response.text ?? "{}").trim();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.answer !== "string" || !parsed.answer.trim()) {
      return {
        reply: null,
        error: "تعذر الحصول على إجابة صالحة"
      };
    }
    return {
      reply: {
        answer: parsed.answer.trim(),
        example: parsed.example?.trim() || void 0,
        translit: parsed.translit?.trim() || void 0,
        tip: parsed.tip?.trim() || void 0
      }
    };
  } catch (err) {
    return {
      reply: null,
      error: formatGeminiError(err)
    };
  }
});
export {
  askLanguageCoach_createServerFn_handler,
  generateLanguageContent_createServerFn_handler
};
