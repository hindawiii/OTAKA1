import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Moon, Palette, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { ArenaSectionIcon } from "./shared/SectionIcons";
import { AppShellBottomNav, AppShellHeader } from "./shared/AppShellNav";
import LanguageRoomContent from "./rooms/LanguageRoomContent";
import WelcomeRoomContent from "./rooms/WelcomeRoomContent";
import DrawingRoomContent from "./rooms/DrawingRoomContent";
import { ROOMS, localizeRoomMeta, type RoomId } from "./rooms/room-catalog";
import "./styles/otaku-go-dashboard.css";
import "./styles/otaku-go-room.css";
import "./rooms/language-room.css";
import "./rooms/special-rooms.css";

export default function OtakuGoRoom({ roomId }: { roomId: RoomId }) {
  const room = ROOMS[roomId];
  const [tab, setTab] = useState(0);
  const { theme, toggleTheme } = useTheme();
  const { locale, dict, toggleLocale } = useI18n();

  if (!room) {
    return (
      <main className="ogd-root ogr-not-found">
        <section className="ogr-not-found-card" aria-labelledby="ogr-room-fallback-title">
          <span className="ogr-not-found-code tabular-nums">{dict.errors.notFoundCode}</span>
          <h1 id="ogr-room-fallback-title" className="ogr-not-found-title">
            {dict.roomShell.notFound}
          </h1>
          <p className="ogr-not-found-desc">{dict.errors.notFoundDesc}</p>
          <div className="ogr-not-found-actions">
            <Link to="/dashboard" search={{ section: "square" }} className="ogr-back-btn">
              {dict.roomShell.backToArena}
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const locRoom = dict.rooms.catalog[room.id] ?? localizeRoomMeta(room, locale);
  const fallbackRoomMeta = localizeRoomMeta(room, locale);

  return (
    <div className={`ogd-root ogr-root room-theme-${room.id}`}>
      <AppShellHeader
        activeSection="square"
        rightSlot={
          <div className="ogd-smart-capsule" role="toolbar" aria-label={dict.header.quickTools}>
            <button
              type="button"
              className="ogd-capsule-btn ogd-lang-toggle"
              onClick={toggleLocale}
              aria-label={
                locale === "ar" ? dict.header.switchToEnglish : dict.header.switchToArabic
              }
              title={locale === "ar" ? dict.header.switchToEnglish : dict.header.switchToArabic}
            >
              {locale === "ar" ? dict.common.shortEn : dict.common.shortAr}
            </button>
            <span className="ogd-capsule-sep" aria-hidden="true" />
            <button
              type="button"
              className="ogr-theme-btn"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? dict.header.switchToLight : dict.header.switchToDark}
              title={theme === "dark" ? dict.header.lightTitle : dict.header.darkTitle}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <span className="ogd-capsule-sep" aria-hidden="true" />
            <Link
              to="/dashboard"
              search={{ section: "square" }}
              className="ogr-back"
              aria-label={dict.roomShell.backToArena}
            >
              <ChevronRight size={17} className="ogd-rtl-flip" />
              <span>{dict.common.back}</span>
            </Link>
            <span className="ogd-capsule-sep" aria-hidden="true" />
            <span className="ogr-capsule-title">{locRoom.shortTitle}</span>
          </div>
        }
      />

      <div className="ogd-main">
        <div className="ogr-workspace">
          <div className="ogr-workspace-main">
            <div className="ogr-header-card ogd-animate-in">
              <div className="ogr-room-icon">
                {room.id === "welcome" ? (
                  <ArenaSectionIcon active size={26} />
                ) : room.id === "drawing" ? (
                  <Palette size={25} />
                ) : (
                  room.badgeText
                )}
              </div>
              <div className="ogr-room-info">
                <h2>{locRoom.title}</h2>
                <p>{locRoom.desc}</p>
              </div>
              <div className="ogr-room-stats tabular-nums">
                <div className="ogr-stat-num">{room.statNum}</div>
                <div className="ogr-stat-label">{locRoom.statLabel}</div>
              </div>
            </div>

            <div
              className="ogr-tabs otk-fit-tabs ogd-animate-in ogd-delay-1"
              role="tablist"
              aria-label={locRoom.title}
            >
              {room.tabs.map((t, i) => {
                const TabIcon = t.Icon;
                const tabLabel = locRoom.tabs[i] ?? fallbackRoomMeta.tabs[i];
                return (
                  <button
                    key={t.label}
                    type="button"
                    role="tab"
                    aria-selected={tab === i}
                    className={`ogr-tab ${tab === i ? "active" : ""}`}
                    onClick={() => setTab(i)}
                  >
                    <TabIcon size={17} aria-hidden="true" />
                    <span>{tabLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="ogr-content ogd-animate-in ogd-delay-2">
              {roomId === "jp" || roomId === "en" || roomId === "ar" ? (
                <LanguageRoomContent
                  roomId={roomId}
                  tab={tab}
                  color={room.color}
                  colorAlt={room.colorAlt}
                  inkColor={room.inkColor}
                />
              ) : roomId === "welcome" ? (
                <WelcomeRoomContent
                  tab={tab}
                  color={room.color}
                  colorAlt={room.colorAlt}
                  inkColor={room.inkColor}
                />
              ) : (
                <DrawingRoomContent
                  tab={tab}
                  color={room.color}
                  colorAlt={room.colorAlt}
                  inkColor={room.inkColor}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <AppShellBottomNav activeSection="square" />
    </div>
  );
}
