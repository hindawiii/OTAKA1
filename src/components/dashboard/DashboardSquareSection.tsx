import { ChevronLeft, Palette } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { interpolate, useI18n } from "@/lib/i18n";
import { ArenaSectionIcon } from "../shared/SectionIcons";

export function DashboardSquareSection({
  roomPracticed,
  onlineMembersCount,
}: {
  roomPracticed: { jp: number; en: number; ar: number };
  onlineMembersCount: number;
}) {
  const { dict } = useI18n();
  const dash = dict.dashboard;

  return (
    <section className="ogd-square-section" aria-label={dash.square.ariaLabel}>
      <div className="ogd-section-header ogd-animate-in">
        <h2>
          <ArenaSectionIcon active size={22} /> {dash.square.title}
        </h2>
        <span className="ogd-section-meta">{dash.square.roomsCount}</span>
      </div>

      <div className="ogd-bento-grid">
        <Link
          to="/room/$id"
          params={{ id: "jp" }}
          className="ogd-bento-card ogd-bento-jp ogd-animate-in"
        >
          <div className="ogd-bento-head">
            <span className="ogd-bento-glyph" aria-hidden="true">
              あ
            </span>
            <span className="ogd-bento-kicker">{dash.square.jpKicker}</span>
          </div>
          <div className="ogd-bento-body">
            <h3 className="ogd-card-title">{dash.square.jpTitle}</h3>
            <p className="ogd-card-desc">{dash.square.jpDesc}</p>
          </div>
          <div className="ogd-bento-foot">
            <span className="ogd-bento-live tabular-nums">
              {roomPracticed.jp > 0
                ? interpolate(dash.square.jpPracticed, { count: roomPracticed.jp })
                : dash.square.jpDefaultMeta}
            </span>
            <span className="ogd-bento-enter">
              <span>{dash.square.enterRoom}</span>
              <ChevronLeft size={14} className="ogd-rtl-flip" aria-hidden="true" />
            </span>
          </div>
        </Link>

        <Link
          to="/room/$id"
          params={{ id: "welcome" }}
          className="ogd-bento-card ogd-bento-welcome ogd-animate-in ogd-delay-1"
        >
          <div className="ogd-bento-head">
            <span className="ogd-bento-glyph" aria-hidden="true">
              <ArenaSectionIcon active size={20} />
            </span>
            <span className="ogd-bento-kicker">{dash.square.welcomeKicker}</span>
          </div>
          <div className="ogd-bento-body">
            <h3 className="ogd-card-title">{dash.square.welcomeTitle}</h3>
            <p className="ogd-card-desc">{dash.square.welcomeDesc}</p>
          </div>
          <div className="ogd-bento-foot">
            <span className="ogd-bento-live tabular-nums">
              {interpolate(dash.square.onlineNow, { count: onlineMembersCount })}
            </span>
            <span className="ogd-bento-enter">
              <span>{dash.square.welcomeAction}</span>
              <ChevronLeft size={14} className="ogd-rtl-flip" aria-hidden="true" />
            </span>
          </div>
        </Link>

        <Link
          to="/room/$id"
          params={{ id: "en" }}
          className="ogd-bento-card ogd-bento-en ogd-animate-in ogd-delay-2"
        >
          <div className="ogd-bento-head">
            <span className="ogd-bento-glyph" aria-hidden="true">
              En
            </span>
            <span className="ogd-bento-kicker">{dash.square.enKicker}</span>
          </div>
          <div className="ogd-bento-body">
            <h3 className="ogd-card-title">{dash.square.enTitle}</h3>
            <p className="ogd-card-desc">{dash.square.enDesc}</p>
          </div>
          <div className="ogd-bento-foot">
            <span className="ogd-bento-live tabular-nums">
              {roomPracticed.en > 0
                ? interpolate(dash.square.practicedCount, { count: roomPracticed.en })
                : dash.square.enDefaultMeta}
            </span>
            <span className="ogd-bento-enter">
              <span>{dash.square.enterShort}</span>
              <ChevronLeft size={14} className="ogd-rtl-flip" aria-hidden="true" />
            </span>
          </div>
        </Link>

        <Link
          to="/room/$id"
          params={{ id: "ar" }}
          className="ogd-bento-card ogd-bento-ar ogd-animate-in ogd-delay-3"
        >
          <div className="ogd-bento-head">
            <span className="ogd-bento-glyph" aria-hidden="true">
              ع
            </span>
            <span className="ogd-bento-kicker">{dash.square.arKicker}</span>
          </div>
          <div className="ogd-bento-body">
            <h3 className="ogd-card-title">{dash.square.arTitle}</h3>
            <p className="ogd-card-desc">{dash.square.arDesc}</p>
          </div>
          <div className="ogd-bento-foot">
            <span className="ogd-bento-live tabular-nums">
              {roomPracticed.ar > 0
                ? interpolate(dash.square.practicedCount, { count: roomPracticed.ar })
                : dash.square.arDefaultMeta}
            </span>
            <span className="ogd-bento-enter">
              <span>{dash.square.enterShort}</span>
              <ChevronLeft size={14} className="ogd-rtl-flip" aria-hidden="true" />
            </span>
          </div>
        </Link>

        <Link
          to="/room/$id"
          params={{ id: "drawing" }}
          className="ogd-bento-card ogd-bento-drawing ogd-animate-in ogd-delay-4"
        >
          <div className="ogd-bento-head">
            <span className="ogd-bento-glyph" aria-hidden="true">
              <Palette size={20} />
            </span>
            <span className="ogd-bento-kicker">{dash.square.drawingKicker}</span>
          </div>
          <div className="ogd-bento-body">
            <h3 className="ogd-card-title">{dash.square.drawingTitle}</h3>
            <p className="ogd-card-desc">{dash.square.drawingDesc}</p>
          </div>
          <div className="ogd-bento-foot">
            <span className="ogd-bento-live">{dash.square.drawingMeta}</span>
            <span className="ogd-bento-enter">
              <span>{dash.square.enterStudio}</span>
              <ChevronLeft size={14} className="ogd-rtl-flip" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
