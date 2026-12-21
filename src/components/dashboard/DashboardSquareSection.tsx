import type { ReactNode } from "react";
import { ChevronLeft, Lock, Palette } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { interpolate, useI18n } from "@/lib/i18n";
import { ROOMS, isRoomLocked, type RoomId } from "../rooms/room-catalog";
import { ArenaSectionIcon } from "../shared/SectionIcons";

interface SquareCardItem {
  id: RoomId;
  cardClass: string;
  glyph: ReactNode;
  kicker: string;
  title: string;
  desc: string;
  meta: string;
  action: string;
}

const DISPLAY_ORDER: readonly RoomId[] = ["jp", "welcome", "drawing", "en", "ar"];

export function DashboardSquareSection({
  roomPracticed,
}: {
  roomPracticed: { jp: number; en: number; ar: number };
}) {
  const { dict } = useI18n();
  const dash = dict.dashboard;
  const soonLabel = dict.rooms.lockedRoom.badge;
  const allRooms = Object.values(ROOMS);
  const activeRoomsCount = allRooms.filter((r) => r.status === "active").length;
  const lockedRoomsCount = allRooms.length - activeRoomsCount;

  const items: SquareCardItem[] = DISPLAY_ORDER.map((id) => {
    switch (id) {
      case "jp":
        return {
          id,
          cardClass: "ogd-bento-jp",
          glyph: "あ",
          kicker: dash.square.jpKicker,
          title: dash.square.jpTitle,
          desc: dash.square.jpDesc,
          meta:
            roomPracticed.jp > 0
              ? interpolate(dash.square.jpPracticed, { count: roomPracticed.jp })
              : dash.square.jpDefaultMeta,
          action: dash.square.enterRoom,
        };
      case "welcome":
        return {
          id,
          cardClass: "ogd-bento-welcome",
          glyph: <ArenaSectionIcon active size={20} />,
          kicker: dash.square.welcomeKicker,
          title: dash.square.welcomeTitle,
          desc: dash.square.welcomeDesc,
          meta: interpolate(dash.square.activeRoomsMeta, { count: activeRoomsCount }),
          action: dash.square.welcomeAction,
        };
      case "drawing":
        return {
          id,
          cardClass: "ogd-bento-drawing",
          glyph: <Palette size={20} />,
          kicker: dash.square.drawingKicker,
          title: dash.square.drawingTitle,
          desc: dash.square.drawingDesc,
          meta: dash.square.drawingMeta,
          action: dash.square.enterStudio,
        };
      case "en":
        return {
          id,
          cardClass: "ogd-bento-en",
          glyph: "En",
          kicker: dash.square.enKicker,
          title: dash.square.enTitle,
          desc: dash.square.enDesc,
          meta:
            roomPracticed.en > 0
              ? interpolate(dash.square.practicedCount, { count: roomPracticed.en })
              : dash.square.enDefaultMeta,
          action: dash.square.enterShort,
        };
      case "ar":
        return {
          id,
          cardClass: "ogd-bento-ar",
          glyph: "ع",
          kicker: dash.square.arKicker,
          title: dash.square.arTitle,
          desc: dash.square.arDesc,
          meta:
            roomPracticed.ar > 0
              ? interpolate(dash.square.practicedCount, { count: roomPracticed.ar })
              : dash.square.arDefaultMeta,
          action: dash.square.enterShort,
        };
    }
  });

  const activeItems = items.filter((item) => !isRoomLocked(item.id));
  const lockedItems = items.filter((item) => isRoomLocked(item.id));

  return (
    <section className="ogd-square-section" aria-label={dash.square.ariaLabel}>
      <div className="ogd-section-header ogd-animate-in">
        <h2>
          <ArenaSectionIcon active size={22} /> {dash.square.title}
        </h2>
        <span className="ogd-section-meta tabular-nums">
          {lockedRoomsCount > 0
            ? interpolate(dash.square.roomsCountSummary, {
                active: activeRoomsCount,
                soon: lockedRoomsCount,
              })
            : dash.square.roomsCount}
        </span>
      </div>

      <div className="ogd-bento-grid">
        {activeItems.map((item, idx) => (
          <Link
            key={item.id}
            to="/room/$id"
            params={{ id: item.id }}
            className={`ogd-bento-card ${item.cardClass} ogd-animate-in${idx > 0 ? ` ogd-delay-${Math.min(idx, 4)}` : ""}`}
          >
            <div className="ogd-bento-head">
              <span className="ogd-bento-glyph" aria-hidden="true">
                {item.glyph}
              </span>
              <span className="ogd-bento-kicker">{item.kicker}</span>
            </div>
            <div className="ogd-bento-body">
              <h3 className="ogd-card-title">{item.title}</h3>
              <p className="ogd-card-desc">{item.desc}</p>
            </div>
            <div className="ogd-bento-foot">
              <span className="ogd-bento-live tabular-nums">{item.meta}</span>
              <span className="ogd-bento-enter">
                <span>{item.action}</span>
                <ChevronLeft size={14} className="ogd-rtl-flip" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {lockedItems.length > 0 && (
        <div className="ogd-soon-group ogd-animate-in ogd-delay-3">
          <div className="ogd-soon-heading">
            <Lock size={12} aria-hidden="true" />
            <span>{dash.square.comingSoonHeading}</span>
          </div>
          <div className="ogd-soon-list">
            {lockedItems.map((item) => (
              <Link key={item.id} to="/room/$id" params={{ id: item.id }} className="ogd-soon-row">
                <span className="ogd-soon-glyph" aria-hidden="true">
                  {item.glyph}
                </span>
                <span className="ogd-soon-text">
                  <strong className="ogd-soon-title">{item.title}</strong>
                  <span className="ogd-soon-desc">{item.desc}</span>
                </span>
                <span className="ogd-soon-action">
                  <span className="ogd-soon-badge">{soonLabel}</span>
                  <ChevronLeft size={14} className="ogd-rtl-flip" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
