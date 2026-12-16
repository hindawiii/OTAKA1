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
import { interpolate, useI18n } from "@/lib/i18n";

type Props = { tab: number; color?: string; colorAlt?: string; inkColor?: string };

const JOINED_KEY = "otaka:drawing:joined";

const LESSON_ICONS: LucideIcon[] = [User, Eye, Activity, Wind, Palette, Layers];

const GALLERY_META: { artist: string; likes: number; Icon: LucideIcon }[] = [
  { artist: "@Kenji_Art", likes: 248, Icon: Flower2 },
  { artist: "@MangaKai", likes: 192, Icon: Swords },
  { artist: "@ChibiQueen", likes: 156, Icon: Sparkles },
  { artist: "@DigitalSora", likes: 134, Icon: Building2 },
  { artist: "@InkMaster", likes: 287, Icon: Flame },
  { artist: "@PastelDream", likes: 201, Icon: Palette },
];

const CHALLENGE_STATS: Record<string, { days: number; joined: number }> = {
  "c-eyes": { days: 3, joined: 47 },
  "c-oc": { days: 18, joined: 23 },
  "c-chibi": { days: 1, joined: 89 },
};

const LEVEL_PCTS = [85, 60, 40, 20];

export default function DrawingRoomContent({ tab }: Props) {
  const { dict } = useI18n();
  const dr = dict.rooms.drawingRoom;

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
        <h3 className="lr-title">{dr.lessonsTitle}</h3>
        <div className="dr-lessons">
          {dr.lessons.map((lesson, idx) => {
            const Icon = LESSON_ICONS[idx] ?? Palette;
            return (
              <div key={lesson.title} className="dr-lesson">
                <div className="dr-lesson-icon" aria-hidden="true">
                  <Icon size={22} />
                </div>
                <div className="dr-lesson-body">
                  <div className="dr-lesson-lvl">{lesson.lvl}</div>
                  <div className="dr-lesson-title">{lesson.title}</div>
                  <div className="dr-lesson-time">
                    <Clock size={12} aria-hidden="true" />
                    <span>{lesson.time}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (tab === 1) {
    return (
      <section className="lr-section room-theme-drawing">
        <h3 className="lr-title">{dr.galleryTitle}</h3>
        <div className="dr-gallery">
          {GALLERY_META.map(({ artist, likes, Icon }, idx) => {
            const title = dr.galleryTitles[idx] ?? artist;
            return (
              <div key={artist} className="dr-art">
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
            );
          })}
        </div>
      </section>
    );
  }

  if (tab === 2) {
    return (
      <section className="lr-section room-theme-drawing">
        <h3 className="lr-title">{dr.challengesTitle}</h3>
        <div className="dr-challenges">
          {dr.challenges.map((c) => {
            const stats = CHALLENGE_STATS[c.id] ?? { days: 7, joined: 15 };
            const isJoined = joinedIds.includes(c.id);
            const totalJoined = stats.joined + (isJoined ? 1 : 0);
            return (
              <div key={c.id} className="dr-challenge">
                <div className="dr-challenge-head">
                  <h4>{c.title}</h4>
                  <span className="dr-challenge-days">
                    {interpolate(dr.daysUnit, { days: stats.days })}
                  </span>
                </div>
                <p>{c.desc}</p>
                <div className="dr-challenge-foot">
                  <span>{interpolate(dr.participantsCount, { count: totalJoined })}</span>
                  <button
                    type="button"
                    className={`dr-challenge-btn ${isJoined ? "joined" : ""}`}
                    onClick={() => toggleChallenge(c.id)}
                  >
                    {isJoined ? (
                      <>
                        <Check size={14} aria-hidden="true" />
                        <span>{dr.joinedBtn}</span>
                      </>
                    ) : (
                      <span>{dr.joinBtn}</span>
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
      <h3 className="lr-title">{dr.levelsTitle}</h3>
      <div className="lr-level-list">
        {dr.levelNames.map((name, idx) => {
          const pct = LEVEL_PCTS[idx] ?? 50;
          return (
            <div key={name}>
              <div className="lr-level-head tabular-nums">
                <span>{name}</span>
                <span>{pct}%</span>
              </div>
              <progress className="lr-progress" max={100} value={pct} aria-label={name} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
