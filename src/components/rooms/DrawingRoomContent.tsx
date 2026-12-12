import { useEffect, useState } from "react";
import {
  Activity,
  Building2,
  Check,
  Clock,
  Eye,
  Flame,
  Flower2,
  Heart,
  Layers,
  Palette,
  Sparkles,
  Swords,
  User,
  Wind,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Props = { tab: number; color?: string; colorAlt?: string; inkColor?: string };

const JOINED_KEY = "otaka:drawing:joined";

const LESSONS: { lvl: string; title: string; time: string; Icon: LucideIcon }[] = [
  { lvl: "مبتدئ", title: "أساسيات رسم الوجه بأسلوب الأنمي", time: "15 دقيقة", Icon: User },
  { lvl: "مبتدئ", title: "العيون المعبّرة ونسب الرأس", time: "20 دقيقة", Icon: Eye },
  { lvl: "متوسط", title: "تشريح الجسم ووضعيات الحركة", time: "35 دقيقة", Icon: Activity },
  { lvl: "متوسط", title: "رسم الشعر وتدفّق الخطوط", time: "25 دقيقة", Icon: Wind },
  { lvl: "متقدم", title: "التلوين الرقمي وبناء الظلال", time: "45 دقيقة", Icon: Palette },
  { lvl: "متقدم", title: "الخلفيات والمنظور المعماري", time: "50 دقيقة", Icon: Layers },
];

const GALLERY: { artist: string; title: string; likes: number; Icon: LucideIcon }[] = [
  { artist: "@Kenji_Art", title: "لوحة الساكورا", likes: 248, Icon: Flower2 },
  { artist: "@MangaKai", title: "غروب الساموراي", likes: 192, Icon: Swords },
  { artist: "@ChibiQueen", title: "تصميم تشيبي", likes: 156, Icon: Sparkles },
  { artist: "@DigitalSora", title: "مدينة مستقبلية", likes: 134, Icon: Building2 },
  { artist: "@InkMaster", title: "روح التنين", likes: 287, Icon: Flame },
  { artist: "@PastelDream", title: "إضاءة ليلية", likes: 201, Icon: Palette },
];

const CHALLENGES = [
  {
    id: "c-eyes",
    title: "تحدي الأسبوع: عيون بعاطفة",
    desc: "ارسم عيناً تعكس الغضب أو الحزن.",
    days: 3,
    joined: 47,
  },
  {
    id: "c-oc",
    title: "تحدي شهري: شخصيتك الأصلية",
    desc: "صمّم شخصية أصلية متكاملة مع خلفية قصصية.",
    days: 18,
    joined: 23,
  },
  {
    id: "c-chibi",
    title: "تحدي سريع: تشيبي في 10 دقائق",
    desc: "اختبر سرعتك في الرسم البسيط.",
    days: 1,
    joined: 89,
  },
];

const LEVELS = [
  { name: "الأساسيات", pct: 85 },
  { name: "التشريح", pct: 60 },
  { name: "التلوين", pct: 40 },
  { name: "الخلفيات", pct: 20 },
];

export default function DrawingRoomContent({ tab }: Props) {
  const [joinedIds, setJoinedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(JOINED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setJoinedIds(parsed);
      }
    } catch {
      /* ignore storage errors */
    }
  }, []);

  const toggleChallenge = (id: string) => {
    setJoinedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(JOINED_KEY, JSON.stringify(next));
      } catch {
        /* ignore storage errors */
      }
      return next;
    });
  };

  if (tab === 0) {
    return (
      <section className="lr-section room-theme-drawing">
        <h3 className="lr-title">الدروس</h3>
        <div className="dr-lessons">
          {LESSONS.map(({ lvl, title, time, Icon }) => (
            <div key={title} className="dr-lesson">
              <div className="dr-lesson-icon" aria-hidden="true">
                <Icon size={22} />
              </div>
              <div className="dr-lesson-body">
                <div className="dr-lesson-lvl">{lvl}</div>
                <div className="dr-lesson-title">{title}</div>
                <div className="dr-lesson-time">
                  <Clock size={12} aria-hidden="true" />
                  <span>{time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (tab === 1) {
    return (
      <section className="lr-section room-theme-drawing">
        <h3 className="lr-title">معرض الأعمال</h3>
        <div className="dr-gallery">
          {GALLERY.map(({ artist, title, likes, Icon }) => (
            <div key={title} className="dr-art">
              <div className="dr-art-thumb" aria-hidden="true">
                <Icon size={32} />
              </div>
              <div className="dr-art-title">{title}</div>
              <div className="dr-art-meta">
                <span dir="ltr">{artist}</span>
                <span className="dr-art-likes">
                  <Heart size={11} aria-hidden="true" />
                  <span>{likes}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (tab === 2) {
    return (
      <section className="lr-section room-theme-drawing">
        <h3 className="lr-title">التحديات</h3>
        <div className="dr-challenges">
          {CHALLENGES.map((c) => {
            const isJoined = joinedIds.includes(c.id);
            const totalJoined = c.joined + (isJoined ? 1 : 0);
            return (
              <div key={c.id} className="dr-challenge">
                <div className="dr-challenge-head">
                  <h4>{c.title}</h4>
                  <span className="dr-challenge-days">{c.days} يوم</span>
                </div>
                <p>{c.desc}</p>
                <div className="dr-challenge-foot">
                  <span>{totalJoined} مشارك</span>
                  <button
                    type="button"
                    className={`dr-challenge-btn ${isJoined ? "joined" : ""}`}
                    onClick={() => toggleChallenge(c.id)}
                  >
                    {isJoined ? (
                      <>
                        <Check size={14} aria-hidden="true" />
                        <span>تم الانضمام</span>
                      </>
                    ) : (
                      <span>انضم</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="lr-section room-theme-drawing">
      <h3 className="lr-title">مستواي في الرسم</h3>
      <div className="lr-level-list">
        {LEVELS.map((l) => (
          <div key={l.name}>
            <div className="lr-level-head tabular-nums">
              <span>{l.name}</span>
              <span>{l.pct}%</span>
            </div>
            <progress className="lr-progress" max={100} value={l.pct} aria-label={l.name} />
          </div>
        ))}
      </div>
    </section>
  );
}
