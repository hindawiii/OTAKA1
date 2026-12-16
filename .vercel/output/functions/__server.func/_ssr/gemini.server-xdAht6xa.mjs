import { T as Type, a as ThinkingLevel, G as GoogleGenAI } from "../_libs/google__genai.mjs";
import "../_libs/p-retry.mjs";
import "../_libs/react.mjs";
import "../_libs/retry.mjs";
import "../_libs/google-auth-library.mjs";
import "child_process";
import "querystring";
import "fs";
import "../_libs/gaxios.mjs";
import "https";
import "../_libs/extend.mjs";
import "stream";
import "../_libs/gcp-metadata.mjs";
import "os";
import "../_libs/json-bigint.mjs";
import "../_libs/bignumber.js.mjs";
import "../_libs/google-logging-utils.mjs";
import "events";
import "process";
import "util";
import "path";
import "../_libs/base64-js.mjs";
import "crypto";
import "../_libs/ecdsa-sig-formatter.mjs";
import "../_libs/safe-buffer.mjs";
import "buffer";
import "../_libs/jws.mjs";
import "../_libs/jwa.mjs";
import "../_libs/buffer-equal-constant-time.mjs";
import "fs/promises";
import "node:stream";
import "node:stream/promises";
import "../_libs/ws.mjs";
import "http";
import "net";
import "tls";
import "url";
import "zlib";
const GEMINI_TEXT_MODEL = "gemini-4-hydrogen";
const GEMINI_FALLBACK_MODEL = "gemini-3.5-flash-lite";
const GeminiType = Type;
const GeminiThinkingLevel = ThinkingLevel;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
function extractStatus(err) {
  if (!err || typeof err !== "object") return void 0;
  const record = err;
  if (typeof record.status === "number") return record.status;
  if (typeof record.code === "number") return record.code;
  const msg = String(record.message || "");
  const match = msg.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  return match ? Number(match[1]) : void 0;
}
function formatGeminiError(err) {
  const status = extractStatus(err);
  const msg = err instanceof Error ? err.message : String(err || "");
  if (status === 400 || status === 401 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
    return "تعذر التحقق من مفتاح Gemini API. يرجى التحقق من المفتاح في Settings > Secrets.";
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(msg)) {
    return "تم بلوغ حد الاستخدام المؤقت لخدمة الذكاء الاصطناعي. يرجى المحاولة بعد قليل.";
  }
  if (status === 404 || /NOT_FOUND/i.test(msg)) {
    return "نموذج الذكاء الاصطناعي المطلوب غير متاح حالياً.";
  }
  return "تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً. يرجى المحاولة مرة أخرى.";
}
async function withGeminiRetry(fn, maxAttempts = 2) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = extractStatus(err);
      const nonRetryable = status === 400 || status === 401 || status === 403 || status === 404 || status === 429;
      if (nonRetryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 350 * attempt));
    }
  }
  throw lastError;
}
async function generateWithModelFallback(ai, buildParams) {
  try {
    return await withGeminiRetry(() => ai.models.generateContent(buildParams(GEMINI_TEXT_MODEL)));
  } catch (err) {
    const status = extractStatus(err);
    const msg = err instanceof Error ? err.message : String(err || "");
    const shouldFallback = status === 404 || status === 429 || /NOT_FOUND|RESOURCE_EXHAUSTED/i.test(msg);
    if (!shouldFallback) {
      throw err;
    }
    return await withGeminiRetry(() => ai.models.generateContent(buildParams(GEMINI_FALLBACK_MODEL)));
  }
}
export {
  GEMINI_FALLBACK_MODEL,
  GEMINI_TEXT_MODEL,
  GeminiThinkingLevel,
  GeminiType,
  formatGeminiError,
  generateWithModelFallback,
  getGeminiClient,
  withGeminiRetry
};
