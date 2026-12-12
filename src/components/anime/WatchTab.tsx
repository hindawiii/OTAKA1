import { useEffect, useState } from "react";
import { Play, Search, Sparkles, Star, Tv } from "lucide-react";
import { fetchSeasonalAnime, type AniMedia } from "@/lib/anilist";
import {
  SectionHeader,
  ExternalButton,
  LoadingShimmer,
  ErrorState,
  MediaCoverImage,
} from "./AnimeShared";

const PLATFORMS = [
  {
    id: "crunchyroll",
    name: "Crunchyroll",
    url: "https://www.crunchyroll.com/search?q=",
    mark: "CR",
    desc: "مكتبة كبيرة مع خطة مجانية مدعومة بالإعلانات",
  },
  {
    id: "netflix",
    name: "Netflix",
    url: "https://www.netflix.com/search?q=",
    mark: "NF",
    desc: "أعمال حصرية ومواسم كاملة",
  },
  {
    id: "tubi",
    name: "Tubi",
    url: "https://tubitv.com/search/",
    mark: "TB",
    desc: "بث مجاني بإعلانات",
  },
  {
    id: "youtube",
    name: "YouTube — Muse Asia",
    url: "https://www.youtube.com/@MuseAsia/videos",
    mark: "YT",
    desc: "حلقات كاملة مرخّصة ومجانية",
  },
] as const;

export default function WatchTab() {
  const [seasonal, setSeasonal] = useState<AniMedia[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [playerActive, setPlayerActive] = useState(false);

  const load = () => {
    setLoading(true);
    setError(false);
    fetchSeasonalAnime(12)
      .then(setSeasonal)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<Tv size={18} className="ams-ico-accent" />}
        title="قناة Muse Asia الرسمية"
        subtitle="حلقات مرخصة ومجانية على YouTube"
      />
      <div className="ams-yt-frame">
        {playerActive ? (
          <iframe
            src="https://www.youtube.com/embed/videoseries?list=PL3_dh4HFcbNuP4WlVCQQiKwTJjGLeF4yj&autoplay=1"
            title="Muse Asia"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="ams-yt-facade"
            onClick={() => setPlayerActive(true)}
            aria-label="تشغيل قائمة Muse Asia الرسمية على يوتيوب"
          >
            <div className="ams-yt-facade-glow" aria-hidden="true" />
            <span className="ams-yt-play-btn" aria-hidden="true">
              <Play size={24} fill="currentColor" />
            </span>
            <span className="ams-yt-facade-title">Muse Asia · قائمة البث الرسمية</span>
            <span className="ams-yt-facade-sub">انقر لتحميل المشغّل ومشاهدة الحلقات المرخّصة</span>
          </button>
        )}
      </div>
      <div className="ams-center-row">
        <ExternalButton href="https://www.youtube.com/@MuseAsia">
          فتح القناة على YouTube
        </ExternalButton>
      </div>

      <SectionHeader
        icon={<Search size={18} className="ams-ico-sky" />}
        title="أين تشاهد العمل؟"
        subtitle="أدخل اسم الأنمي للبحث المباشر عبر المنصات الرسمية"
      />
      <div className="ams-search-row">
        <input
          className="ams-search-input"
          placeholder="مثال: Demon Slayer, Jujutsu Kaisen..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="اسم الأنمي للبحث عبر المنصات الرسمية"
        />
      </div>
      <div className="ams-platforms">
        {PLATFORMS.map((p) => {
          const q = encodeURIComponent(search || "anime");
          return (
            <a
              key={p.name}
              href={search ? `${p.url}${q}` : p.url.replace(/search.*/, "")}
              target="_blank"
              rel="noopener noreferrer"
              className="ams-platform"
            >
              <div className={`ams-platform-icon brand-${p.id}`} aria-hidden="true">
                {p.mark}
              </div>
              <div className="ams-platform-info">
                <div className="ams-platform-name">{p.name}</div>
                <div className="ams-platform-desc">{p.desc}</div>
              </div>
              <div className="ams-platform-cta">بحث</div>
            </a>
          );
        })}
      </div>

      <SectionHeader
        icon={<Sparkles size={18} className="ams-ico-gold" />}
        title="أنمي الموسم الحالي"
        subtitle="بيانات محدثة من AniList حسب الشعبية"
      />
      {loading && <LoadingShimmer count={6} />}
      {error && <ErrorState onRetry={load} />}
      {seasonal && (
        <div className="ams-seasonal-grid">
          {seasonal.map((m) => (
            <a
              key={m.id}
              href={m.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ams-seasonal-card"
            >
              <MediaCoverImage
                src={m.coverImage.large}
                alt={m.title.english || m.title.romaji}
                className="ams-seasonal-img"
              />
              <div className="ams-seasonal-info">
                <div className="ams-seasonal-title" dir="auto">
                  {m.title.english || m.title.romaji}
                </div>
                <div className="ams-seasonal-meta">
                  <span>
                    {m.format} · {m.episodes ?? "?"} حلقة
                  </span>
                  {m.averageScore != null && (
                    <span className="ams-inline-rating">
                      <span aria-hidden="true">·</span>
                      <Star size={11} className="ams-star-ico" aria-hidden="true" />
                      <span>{(m.averageScore / 10).toFixed(1)}</span>
                    </span>
                  )}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
