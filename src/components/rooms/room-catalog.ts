import {
  BarChart3,
  BookOpen,
  Compass,
  HelpCircle,
  Languages,
  ListChecks,
  MessageSquare,
  Palette,
  Pencil,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Locale } from "@/lib/i18n/types";

export type RoomId = "jp" | "en" | "ar" | "welcome" | "drawing";
export type RoomStatus = "active" | "coming_soon";

export type RoomMeta = {
  id: RoomId;
  status: RoomStatus;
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
  tabs: { Icon: LucideIcon; label: string; labelEn: string }[];
  en: {
    title: string;
    shortTitle: string;
    desc: string;
    statLabel: string;
  };
};

export const ROOMS: Record<RoomId, RoomMeta> = {
  jp: {
    id: "jp",
    status: "active",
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
      { Icon: Languages, label: "الأحرف", labelEn: "Characters" },
      { Icon: MessageSquare, label: "الجمل", labelEn: "Phrases" },
      { Icon: BookOpen, label: "القواعد", labelEn: "Grammar" },
      { Icon: BarChart3, label: "مستواي", labelEn: "Progress" },
    ],
    en: {
      title: "Learn Japanese",
      shortTitle: "Japanese",
      desc: "Hiragana · Katakana · Numbers · N5 Particles & Grammar",
      statLabel: "learners",
    },
  },
  en: {
    id: "en",
    status: "coming_soon",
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
      { Icon: Languages, label: "الأحرف", labelEn: "Alphabet" },
      { Icon: MessageSquare, label: "الجمل", labelEn: "Phrases" },
      { Icon: BookOpen, label: "القواعد", labelEn: "Grammar" },
      { Icon: BarChart3, label: "مستواي", labelEn: "Progress" },
    ],
    en: {
      title: "Learn English",
      shortTitle: "English",
      desc: "Alphabet · Phonics · Pronouns · CEFR A1-A2 Tenses",
      statLabel: "learners",
    },
  },
  ar: {
    id: "ar",
    status: "coming_soon",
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
      { Icon: Languages, label: "الأحرف", labelEn: "Letters" },
      { Icon: MessageSquare, label: "الجمل", labelEn: "Phrases" },
      { Icon: BookOpen, label: "القواعد", labelEn: "Grammar" },
      { Icon: BarChart3, label: "مستواي", labelEn: "Progress" },
    ],
    en: {
      title: "Classical Arabic",
      shortTitle: "Arabic",
      desc: "Letter Forms · Diacritics & Tanween · Pronouns & Syntax",
      statLabel: "learners",
    },
  },
  welcome: {
    id: "welcome",
    status: "active",
    badgeText: "01",
    Icon: Compass,
    title: "استقبال الجدد",
    shortTitle: "الاستقبال",
    desc: "دليل البداية · تحديد المسار · قواعد الساحة · نظرة عامة",
    statNum: "3",
    statLabel: "غرف نشطة",
    color: "#e11d48",
    colorAlt: "#be123c",
    inkColor: "var(--otk-coral-ink, #ff8e8e)",
    tabs: [
      { Icon: ListChecks, label: "الدليل", labelEn: "Guide" },
      { Icon: HelpCircle, label: "المسار", labelEn: "Path" },
      { Icon: ShieldCheck, label: "القواعد", labelEn: "Rules" },
      { Icon: Users, label: "المجتمع", labelEn: "Overview" },
    ],
    en: {
      title: "Newcomers Lobby",
      shortTitle: "Welcome",
      desc: "Starter Guide · Choose Your Path · Arena Rules · Live Status",
      statLabel: "Live Rooms",
    },
  },
  drawing: {
    id: "drawing",
    status: "active",
    badgeText: "Art",
    Icon: Palette,
    title: "تعلم الرسم",
    shortTitle: "الرسم",
    desc: "4 مراحل عملية · 16 درساً · حفظ محلي حقيقي",
    statNum: "16",
    statLabel: "درساً",
    color: "#9333ea",
    colorAlt: "#7e22ce",
    inkColor: "var(--otk-purple-ink, #d8b4fe)",
    tabs: [
      { Icon: Pencil, label: "المسار", labelEn: "Path" },
      { Icon: Target, label: "المؤقت", labelEn: "Timer" },
      { Icon: BarChart3, label: "تقدمي", labelEn: "Progress" },
    ],
    en: {
      title: "Drawing Studio",
      shortTitle: "Drawing",
      desc: "4 structured phases · 16 lessons · real local progress",
      statLabel: "lessons",
    },
  },
};

export function isRoomLocked(roomId: RoomId): boolean {
  return ROOMS[roomId]?.status === "coming_soon";
}

export function localizeRoomMeta(room: RoomMeta, locale: Locale = "ar") {
  if (locale === "en") {
    return {
      title: room.en.title,
      shortTitle: room.en.shortTitle,
      desc: room.en.desc,
      statLabel: room.en.statLabel,
      tabs: room.tabs.map((t) => t.labelEn),
    };
  }
  return {
    title: room.title,
    shortTitle: room.shortTitle,
    desc: room.desc,
    statLabel: room.statLabel,
    tabs: room.tabs.map((t) => t.label),
  };
}
