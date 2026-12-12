import { useEffect, useState } from "react";
import { Building2, CalendarClock, Flame, Star } from "lucide-react";
import { fetchTrendingAnime, fetchAiringSchedule, type AniMedia } from "@/lib/anilist";
import {
  SectionHeader,
  ExternalButton,
  CountdownTimer,
  LoadingShimmer,
  ErrorState,
  MediaCoverImage,
} from "./AnimeShared";

const NEWS_SECTIONS = [
  { id: "all", label: "الكل" },
  { id: "airing", label: "الحلقات القادمة" },
  { id: "trending", label: "الأكثر رواجاً" },
  { id: "studios", label: "الاستوديوهات" },
] as const;

type NewsSectionFilter = (typeof NEWS_SECTIONS)[number]["id"];

const STUDIO_ACCOUNTS = [
  { name: "MAPPA", handle: "@MAPPA_Info", url: "https://twitter.com/MAPPA_Info" },
  { name: "Ufotable", handle: "@ufotable", url: "https://twitter.com/ufotable" },
  { name: "WIT Studio", handle: "@witstudio_jp", url: "https://twitter.com/witstudio_jp" },
  { name: "Bones", handle: "@bones_official", url: "https://twitter.com/bones_official" },
  { name: "Toei Animation", handle: "@toei_anime_PR", url: "https://twitter.com/toei_anime_PR" },
  { name: "MADHOUSE", handle: "@madhouse_co_ltd", url: "https://twitter.com/madhouse_co_ltd" },
] as const;

function summarizeText(raw: string, maxLen = 115): string {
  const clean = raw
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

export default function NewsTab() {
  const [trending, setTrending] = useState<AniMedia[] | null>(null);
  const [airing, setAiring] = useState<AniMedia[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<NewsSectionFilter>("all");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError(false);
    Promise.all([fetchTrendingAnime(8), fetchAiringSchedule(8)])
      .then(([t, a]) => {
        setTrending(t);
        setAiring(a);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const showAiring = filter === "all" || filter === "airing";
  const showTrending = filter === "all" || filter === "trending";
  const showStudios = filter === "all" || filter === "studios";

  return (
    <div className="ams-tab-content">
      <div className="ams-cat-bar" role="tablist" aria-label="تصفية المستجدات">
        {NEWS_SECTIONS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={filter === c.id}
            className={`ams-cat-pill ${filter === c.id ? "active" : ""}`}
            onClick={() => setFilter(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {showAiring && (
        <>
          <SectionHeader
            icon={<CalendarClock size={18} className="ams-ico-accent" />}
            title="الحلقات القادمة"
            subtitle="عدّ تنازلي مباشر لموعد البث"
          />
          {loading && <LoadingShimmer count={4} />}
          {error && <ErrorState onRetry={load} />}
          {airing && (
            <div className="ams-countdown-grid">
              {airing.slice(0, 6).map((m) => (
                <div key={m.id} className="ams-countdown-card">
                  <MediaCoverImage
                    src={m.coverImage.large}
                    alt={m.title.english || m.title.romaji}
                    className="ams-countdown-thumb"
                  />
                  <div className="ams-countdown-info">
                    <div className="ams-countdown-title" dir="auto">
                      {m.title.english || m.title.romaji}
                    </div>
                    <div className="ams-countdown-ep">
                      حلقة {m.nextAiringEpisode!.episode} خلال{" "}
                      <CountdownTimer seconds={m.nextAiringEpisode!.timeUntilAiring} />
                    </div>
                    {m.siteUrl && (
                      <ExternalButton href={m.siteUrl} variant="ghost">
                        AniList
                      </ExternalButton>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {showTrending && (
        <>
          <SectionHeader
            icon={<Flame size={18} className="ams-ico-gold" />}
            title="الأكثر رواجاً"
            subtitle="بيانات محدثة من AniList"
          />
          {loading && <LoadingShimmer count={4} />}
          {trending && (
            <div className="ams-news-grid">
              {trending.map((m) => {
                const genres = (m.genres || []).slice(0, 2);
                return (
                  <article key={m.id} className="ams-news-card">
                    <div className="ams-news-cover">
                      <MediaCoverImage
                        src={m.coverImage.large}
                        alt={m.title.english || m.title.romaji}
                        className="ams-news-cover-img"
                      />
                      <div className="ams-news-cover-scrim" aria-hidden="true" />
                      {m.averageScore != null && (
                        <span className="ams-score">
                          <Star size={12} className="ams-star-ico" aria-hidden="true" />
                          <span>{(m.averageScore / 10).toFixed(1)}</span>
                        </span>
                      )}
                    </div>
                    <div className="ams-news-body">
                      {genres.length > 0 && (
                        <div className="ams-news-meta-line">{genres.join(" · ")}</div>
                      )}
                      <h4 className="ams-news-title" dir="auto">
                        {m.title.english || m.title.romaji}
                      </h4>
                      {m.description && (
                        <p className="ams-news-desc" dir="auto">
                          {summarizeText(m.description)}
                        </p>
                      )}
                      {m.siteUrl && <ExternalButton href={m.siteUrl}>التفاصيل</ExternalButton>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {showStudios && (
        <>
          <SectionHeader
            icon={<Building2 size={18} className="ams-ico-sky" />}
            title="حسابات الاستوديوهات الرسمية"
            subtitle="متابعة الإعلانات من المصدر الرسمي على X"
          />
          <div className="ams-studio-grid">
            {STUDIO_ACCOUNTS.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ams-studio-card"
              >
                <div className="ams-studio-name">{s.name}</div>
                <div className="ams-studio-handle" dir="ltr">
                  {s.handle}
                </div>
                <div className="ams-studio-cta">عرض على X</div>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
