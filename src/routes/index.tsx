import { createFileRoute, redirect } from "@tanstack/react-router";
import { CONTENT_REVIEW_MODE, entryDestination } from "@/lib/access-mode";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: entryDestination(CONTENT_REVIEW_MODE), replace: true });
  },
  head: () => ({
    meta: [
      { title: "OTAKA — مجتمع الأنمي" },
      { name: "description", content: "عالم الأنمي في جيبك - انضم إلى مجتمع OTAKA" },
      { property: "og:title", content: "OTAKA — مجتمع الأنمي" },
      { property: "og:description", content: "استكشف الألعاب والغرف التعليمية والأنمي في OTAKA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Sans+JP:wght@500;700&family=Space+Grotesk:wght@500;600;700&display=swap",
      },
    ],
  }),
});
