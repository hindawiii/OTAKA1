import { ClientOnly, createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Compass } from "lucide-react";
import OtakuGoRoom from "@/components/OtakuGoRoom";
import { ROOMS, type RoomId } from "@/components/rooms/room-catalog";
import { useI18n } from "@/lib/i18n";
import "@/components/styles/otaku-go-dashboard.css";
import "@/components/styles/otaku-go-room.css";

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

function RoomNotFoundScreen() {
  const { dir, locale, dict } = useI18n();

  return (
    <main dir={dir} lang={locale} className="ogd-root ogr-not-found">
      <section className="ogr-not-found-card" aria-labelledby="ogr-not-found-title">
        <div className="ogr-not-found-icon" aria-hidden="true">
          <Compass size={28} />
        </div>
        <span className="ogr-not-found-code tabular-nums">{dict.errors.notFoundCode}</span>
        <h1 id="ogr-not-found-title" className="ogr-not-found-title">
          {dict.roomShell.notFound}
        </h1>
        <p className="ogr-not-found-desc">{dict.errors.notFoundDesc}</p>
        <div className="ogr-not-found-actions">
          <Link to="/dashboard" search={{ section: "square" }} className="ogr-back-btn">
            {dict.roomShell.backToArena}
          </Link>
          <Link to="/dashboard" className="ogr-not-found-home">
            {dict.errors.goHome}
          </Link>
        </div>
      </section>
    </main>
  );
}

function RoomPage() {
  const { id } = Route.useParams();
  if (id === "games") {
    return <Navigate to="/dashboard" search={{ section: "games" }} replace />;
  }
  if (!(id in ROOMS)) {
    return (
      <ClientOnly fallback={<div className="min-h-screen bg-background" />}>
        <RoomNotFoundScreen />
      </ClientOnly>
    );
  }
  const validId = id as RoomId;
  return (
    <ClientOnly fallback={<div className="min-h-screen bg-background" />}>
      <OtakuGoRoom roomId={validId} />
    </ClientOnly>
  );
}
