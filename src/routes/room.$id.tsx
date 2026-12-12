import { createFileRoute, Navigate } from "@tanstack/react-router";
import OtakuGoRoom, { ROOMS, type RoomId } from "@/components/OtakuGoRoom";

export const Route = createFileRoute("/room/$id")({
  head: () => ({
    meta: [
      { title: "OTAKA — الغرفة" },
      { name: "description", content: "غرفة من ساحة OTAKA." },
      { property: "og:title", content: "OTAKA — الغرف التعليمية" },
      { property: "og:description", content: "استكشف محتوى الغرف التعليمية في ساحة OTAKA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RoomPage,
});

function RoomPage() {
  const { id } = Route.useParams();
  if (id === "games") {
    return <Navigate to="/dashboard" search={{ section: "games" }} replace />;
  }
  const validId = (id in ROOMS ? id : "welcome") as RoomId;
  return <OtakuGoRoom roomId={validId} />;
}
