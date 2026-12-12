import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  BookOpen,
  Compass,
  Palette,
  Languages,
  MessageSquare,
  BarChart3,
  ListChecks,
  HelpCircle,
  ShieldCheck,
  Users,
  Pencil,
  Image as ImageIcon,
  Moon,
  Sun,
  Target,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { ArenaSectionIcon } from "./SectionIcons";
import { AppShellBottomNav, AppShellHeader } from "./shared/AppShellNav";
import LanguageRoomContent from "./rooms/LanguageRoomContent";
import WelcomeRoomContent from "./rooms/WelcomeRoomContent";
import DrawingRoomContent from "./rooms/DrawingRoomContent";
import "./otaku-go-dashboard.css";
import "./otaku-go-room.css";
import "./rooms/language-room.css";
import "./rooms/special-rooms.css";

export type RoomId = "jp" | "en" | "ar" | "welcome" | "drawing";

type RoomMeta = {
  id: RoomId;
  badgeText: string;
  Icon: LucideIcon;
  title: string;
  shortTitle: string;
  desc: string;
  statNum: string;
  statLabel: string;
  color: string;
  colorAlt: string;
  inkColor: string;
  tabs: { Icon: LucideIcon; label: string }[];
};

export const ROOMS: Record<RoomId, RoomMeta> = {
  jp: {
    id: "jp",
    badgeText: "あ",
    Icon: BookOpen,
    title: "تعلم اليابانية",
    shortTitle: "اليابانية",
    desc: "هيراغانا · كاتاكانا · أرقام · جسيمات وقواعد N5",
    statNum: "89",
    statLabel: "متعلم",
    color: "#dc2626",
    colorAlt: "#b91c1c",
    inkColor: "var(--otk-coral-ink, #ff8e8e)",
    tabs: [
      { Icon: Languages, label: "الأحرف" },
      { Icon: MessageSquare, label: "الجمل" },
      { Icon: BookOpen, label: "القواعد" },
      { Icon: BarChart3, label: "مستواي" },
    ],
  },
  en: {
    id: "en",
    badgeText: "En",
    Icon: Languages,
    title: "تعلم الإنجليزية",
    shortTitle: "الإنجليزية",
    desc: "أبجدية · صوتيات مركّبة · ضمائر · أزمنة CEFR A1-A2",
    statNum: "56",
    statLabel: "متعلم",
    color: "#0369a1",
    colorAlt: "#1d4ed8",
    inkColor: "var(--otk-sky-ink, #38bdf8)",
    tabs: [
      { Icon: Languages, label: "الأحرف" },
      { Icon: MessageSquare, label: "الجمل" },
      { Icon: BookOpen, label: "القواعد" },
      { Icon: BarChart3, label: "مستواي" },
    ],
  },
  ar: {
    id: "ar",
    badgeText: "ع",
    Icon: BookOpen,
    title: "العربية الفصحى",
    shortTitle: "الفصحى",
    desc: "الحروف وأشكالها · الحركات والتنوين · ضمائر ونحو",
    statNum: "43",
    statLabel: "متعلم",
    color: "#15803d",
    colorAlt: "#166534",
    inkColor: "var(--otk-green-ink, #6ee7b7)",
    tabs: [
      { Icon: Languages, label: "الأحرف" },
      { Icon: MessageSquare, label: "الجمل" },
      { Icon: BookOpen, label: "القواعد" },
      { Icon: BarChart3, label: "مستواي" },
    ],
  },
  welcome: {
    id: "welcome",
    badgeText: "01",
    Icon: Compass,
    title: "استقبال الجدد",
    shortTitle: "الاستقبال",
    desc: "دليل البداية · تحديد المسار · قواعد الساحة · نظرة عامة",
    statNum: "124",
    statLabel: "نشط",
    color: "#e11d48",
    colorAlt: "#be123c",
    inkColor: "var(--otk-coral-ink, #ff8e8e)",
    tabs: [
      { Icon: ListChecks, label: "الدليل" },
      { Icon: HelpCircle, label: "المسار" },
      { Icon: ShieldCheck, label: "القواعد" },
      { Icon: Users, label: "المجتمع" },
    ],
  },
  drawing: {
    id: "drawing",
    badgeText: "Art",
    Icon: Palette,
    title: "تعلم الرسم",
    shortTitle: "الرسم",
    desc: "دروس الرسم · المعرض · التحديات · تتبع التقدم",
    statNum: "67",
    statLabel: "رسام",
    color: "#9333ea",
    colorAlt: "#7e22ce",
    inkColor: "var(--otk-purple-ink, #d8b4fe)",
    tabs: [
      { Icon: Pencil, label: "الدروس" },
      { Icon: ImageIcon, label: "المعرض" },
      { Icon: Target, label: "التحديات" },
      { Icon: BarChart3, label: "مستواي" },
    ],
  },
};

export default function OtakuGoRoom({ roomId }: { roomId: RoomId }) {
  const room = ROOMS[roomId];
  const [tab, setTab] = useState(0);
  const { theme, toggleTheme } = useTheme();

  if (!room) {
    return (
      <div className="ogd-root ogr-not-found" dir="rtl">
        <h2>الغرفة غير موجودة</h2>
        <Link to="/dashboard" className="ogr-back-btn">
          العودة للساحة
        </Link>
      </div>
    );
  }

  return (
    <div className={`ogd-root ogr-root room-theme-${room.id}`} dir="rtl">
      <AppShellHeader
        activeSection="square"
        rightSlot={
          <div className="ogd-smart-capsule">
            <button
              type="button"
              className="ogr-theme-btn"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "التبديل إلى الوضع النهاري الدافئ" : "التبديل إلى الوضع الليلي"
              }
              title={theme === "dark" ? "الوضع النهاري الدافئ" : "الوضع الليلي"}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <span className="ogd-capsule-sep" aria-hidden="true" />
            <Link
              to="/dashboard"
              search={{ section: "square" }}
              className="ogr-back"
              aria-label="رجوع إلى الساحة"
            >
              <ChevronRight size={17} />
              <span>رجوع</span>
            </Link>
            <span className="ogd-capsule-sep" aria-hidden="true" />
            <span className="ogr-capsule-title">{room.shortTitle}</span>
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
                <h2>{room.title}</h2>
                <p>{room.desc}</p>
              </div>
              <div className="ogr-room-stats tabular-nums">
                <div className="ogr-stat-num">{room.statNum}</div>
                <div className="ogr-stat-label">{room.statLabel}</div>
              </div>
            </div>

            <div
              className="ogr-tabs ogd-animate-in ogd-delay-1"
              role="tablist"
              aria-label={room.title}
            >
              {room.tabs.map((t, i) => {
                const TabIcon = t.Icon;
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
                    <span>{t.label}</span>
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
