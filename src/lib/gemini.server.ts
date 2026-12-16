import { GoogleGenAI, ThinkingLevel, Type, type GenerateContentParameters } from "@google/genai";

export const GEMINI_TEXT_MODEL = "gemini-4-hydrogen";
export const GEMINI_FALLBACK_MODEL = "gemini-3.5-flash-lite";
export const GeminiType = Type;
export const GeminiThinkingLevel = ThinkingLevel;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractStatus(err: unknown): number | undefined {
  if (!err || typeof err !== "object") return undefined;
  const record = err as { status?: number; code?: number; message?: string };
  if (typeof record.status === "number") return record.status;
  if (typeof record.code === "number") return record.code;
  const msg = String(record.message || "");
  const match = msg.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  return match ? Number(match[1]) : undefined;
}

export function formatGeminiError(err: unknown, locale: "ar" | "en" = "ar"): string {
  const status = extractStatus(err);
  const msg = err instanceof Error ? err.message : String(err || "");
  const isEn = locale === "en";

  if (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    /API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)
  ) {
    return isEn
      ? "Could not verify the Gemini API key. Please check your key in Settings > Secrets."
      : "تعذر التحقق من مفتاح Gemini API. يرجى التحقق من المفتاح في Settings > Secrets.";
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(msg)) {
    return isEn
      ? "AI service temporary rate limit reached. Please try again shortly."
      : "تم بلوغ حد الاستخدام المؤقت لخدمة الذكاء الاصطناعي. يرجى المحاولة بعد قليل.";
  }
  if (status === 404 || /NOT_FOUND/i.test(msg)) {
    return isEn
      ? "The requested AI model is currently unavailable."
      : "نموذج الذكاء الاصطناعي المطلوب غير متاح حالياً.";
  }
  return isEn
    ? "Could not connect to the AI service right now. Please try again."
    : "تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً. يرجى المحاولة مرة أخرى.";
}

export async function withGeminiRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = extractStatus(err);
      const nonRetryable =
        status === 400 || status === 401 || status === 403 || status === 404 || status === 429;
      if (nonRetryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 350 * attempt));
    }
  }
  throw lastError;
}

export async function generateWithModelFallback(
  ai: GoogleGenAI,
  buildParams: (model: string) => GenerateContentParameters,
) {
  try {
    return await withGeminiRetry(() => ai.models.generateContent(buildParams(GEMINI_TEXT_MODEL)));
  } catch (err) {
    const status = extractStatus(err);
    const msg = err instanceof Error ? err.message : String(err || "");
    const shouldFallback =
      status === 404 || status === 429 || /NOT_FOUND|RESOURCE_EXHAUSTED/i.test(msg);
    if (!shouldFallback) {
      throw err;
    }
    return await withGeminiRetry(() =>
      ai.models.generateContent(buildParams(GEMINI_FALLBACK_MODEL)),
    );
  }
}
