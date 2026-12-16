import { createServerFn } from "@tanstack/react-start";

export const fetchLinkPreview = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const i = (input || {}) as { url?: unknown; locale?: unknown };
    const url = typeof i.url === "string" ? i.url.trim() : "";
    if (!url || url.length > 2048) {
      throw new Error("valid url required");
    }
    const locale: "ar" | "en" = i.locale === "en" ? "en" : "ar";
    return { url, locale };
  })
  .handler(async ({ data }) => {
    const [
      { resolveLinkPreview },
      { RATE_LIMIT_POLICIES, getServerFnClientIp, sharedRateLimiter },
    ] = await Promise.all([import("./link-preview.server"), import("./rate-limit.server")]);
    const clientIp = await getServerFnClientIp();
    const rate = sharedRateLimiter.consume(RATE_LIMIT_POLICIES.linkPreview, clientIp);
    if (!rate.allowed) {
      return { preview: null };
    }
    const preview = await resolveLinkPreview(data.url, data.locale);
    return { preview };
  });
