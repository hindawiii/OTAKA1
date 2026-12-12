import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import OtakuGoDashboard from "@/components/OtakuGoDashboard";

const VALID_SECTIONS = ["messages", "square", "games", "anime", "profile"] as const;
type DashboardSection = (typeof VALID_SECTIONS)[number];

export const Route = createFileRoute("/dashboard")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { section?: DashboardSection; chatUser?: string } => {
    const raw = typeof search.section === "string" ? search.section : undefined;
    const chatUser =
      typeof search.chatUser === "string" && search.chatUser.trim()
        ? search.chatUser.trim()
        : undefined;
    return {
      ...(VALID_SECTIONS.includes(raw as DashboardSection)
        ? { section: raw as DashboardSection }
        : {}),
      ...(chatUser ? { chatUser } : {}),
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
  const { section, chatUser } = Route.useSearch();
  return (
    <ClientOnly fallback={<div className="min-h-screen bg-background" />}>
      <OtakuGoDashboard initialSection={section} initialChatUser={chatUser} />
    </ClientOnly>
  );
}
