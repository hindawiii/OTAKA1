import {
  BarChart3,
  BookOpen,
  Compass,
  HelpCircle,
  Image as ImageIcon,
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

export type RoomMeta = {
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
      { Icon: ListChecks, label: "الدليل", labelEn: "Guide" },
      { Icon: HelpCircle, label: "المسار", labelEn: "Path" },
      { Icon: ShieldCheck, label: "القواعد", labelEn: "Rules" },
      { Icon: Users, label: "المجتمع", labelEn: "Community" },
    ],
    en: {
      title: "Newcomers Lobby",
      shortTitle: "Welcome",
      desc: "Starter Guide · Choose Your Path · Arena Rules · Overview",
      statLabel: "active",
    },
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
      { Icon: Pencil, label: "الدروس", labelEn: "Lessons" },
      { Icon: ImageIcon, label: "المعرض", labelEn: "Gallery" },
      { Icon: Target, label: "التحديات", labelEn: "Challenges" },
      { Icon: BarChart3, label: "مستواي", labelEn: "Progress" },
    ],
    en: {
      title: "Drawing Studio",
      shortTitle: "Drawing",
      desc: "Drawing Lessons · Gallery · Weekly Challenges · Progress",
      statLabel: "artists",
    },
  },
};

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
