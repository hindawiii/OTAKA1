import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import OtakuGoDashboard from "@/components/OtakuGoDashboard";

import { isValidDropCode, normalizeDropCode } from "@/lib/otaka-drop";

const VALID_SECTIONS = ["messages", "square", "games", "anime", "profile"] as const;
type DashboardSection = (typeof VALID_SECTIONS)[number];

export const Route = createFileRoute("/dashboard")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { section?: DashboardSection; chatUser?: string; drop?: string } => {
    const raw = typeof search.section === "string" ? search.section : undefined;
    const chatUser =
      typeof search.chatUser === "string" && search.chatUser.trim()
        ? search.chatUser.trim()
        : undefined;
    const rawDrop = typeof search.drop === "string" ? normalizeDropCode(search.drop) : "";
    const drop = isValidDropCode(rawDrop) ? rawDrop : undefined;
    return {
      ...(VALID_SECTIONS.includes(raw as DashboardSection)
        ? { section: raw as DashboardSection }
        : {}),
      ...(chatUser ? { chatUser } : {}),
      ...(drop ? { drop } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "OTAKA — لوحة التحكم" },
      { name: "description", content: "لوحة تحكم مجتمع OTAKA للأنمي والمانجا." },
      { property: "og:title", content: "OTAKA — لوحة التحكم" },
      { property: "og:description", content: "الساحة والألعاب والأنمي والملف الشخصي في OTAKA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { section, chatUser, drop } = Route.useSearch();
  return (
    <ClientOnly fallback={<div className="min-h-screen bg-background" />}>
      <OtakuGoDashboard
        initialSection={section}
        initialChatUser={chatUser}
        initialDropCode={drop}
      />
    </ClientOnly>
  );
}
