import { createServerFn } from "@tanstack/react-start";

export const fetchLinkPreview = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const url =
      typeof (input as { url?: unknown })?.url === "string"
        ? (input as { url: string }).url.trim()
        : "";
    if (!url || url.length > 2048) {
      throw new Error("valid url required");
    }
    return { url };
  })
  .handler(async ({ data }) => {
    const { resolveLinkPreview } = await import("./link-preview.server");
    const preview = await resolveLinkPreview(data.url);
    return { preview };
  });
