import { useEffect, useState } from "react";
import { ExternalLink, Globe, Play } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { isFacebookUrl, parseYouTubeId } from "@/lib/chat-media";
import { fetchLinkPreview } from "@/lib/link-preview.functions";
import type { LinkPreviewData } from "@/lib/link-preview.server";

const CLIENT_PREVIEW_CACHE = new Map<string, LinkPreviewData>();

export default function LinkPreviewCard({ url }: { url: string }) {
  const getPreview = useServerFn(fetchLinkPreview);
  const ytFallbackId = parseYouTubeId(url);
  const fbFallback = isFacebookUrl(url);

  const [preview, setPreview] = useState<LinkPreviewData | null>(() => {
    const cached = CLIENT_PREVIEW_CACHE.get(url);
    if (cached) return cached;
    if (ytFallbackId) {
      return {
        url,
        provider: "youtube",
        domain: "youtube.com",
        youtubeId: ytFallbackId,
        title: "مقطع فيديو من يوتيوب",
        image: `https://i.ytimg.com/vi/${ytFallbackId}/hqdefault.jpg`,
      };
    }
    if (fbFallback) {
      return {
        url,
        provider: "facebook",
        domain: "facebook.com",
        title: "مشاركة من فيسبوك",
        description: "افتح الرابط للمعاينة بأمان خارج التطبيق",
      };
    }
    return null;
  });

  const [playingYt, setPlayingYt] = useState(false);

  useEffect(() => {
    if (CLIENT_PREVIEW_CACHE.has(url)) return;
    let alive = true;
    getPreview({ data: { url } })
      .then((res) => {
        if (!alive || !res?.preview) return;
        CLIENT_PREVIEW_CACHE.set(url, res.preview);
        setPreview(res.preview);
      })
      .catch(() => {
        /* graceful fallback already handled */
      });
    return () => {
      alive = false;
    };
  }, [getPreview, url]);

  if (!preview) return null;

  if (preview.provider === "youtube" && preview.youtubeId) {
    return (
      <div
        className="ogc-link-card yt"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
      >
        {playingYt ? (
          <div className="ogc-yt-frame-wrap">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${preview.youtubeId}?autoplay=1&rel=0`}
              title={preview.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        ) : (
          <button
            type="button"
            className="ogc-yt-facade"
            onClick={() => setPlayingYt(true)}
            aria-label={`تشغيل ${preview.title}`}
          >
            {preview.image && (
              <img
                src={preview.image}
                alt={preview.title}
                referrerPolicy="no-referrer"
                loading="lazy"
              />
            )}
            <span className="ogc-yt-play-badge" aria-hidden="true">
              <Play size={20} fill="currentColor" />
            </span>
          </button>
        )}
        <div className="ogc-link-card-body">
          <div className="ogc-link-card-kicker">
            YouTube{preview.author ? ` · ${preview.author}` : ""}
          </div>
          <div className="ogc-link-card-title">{preview.title}</div>
          <a
            href={preview.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ogc-link-card-open"
          >
            <span>فتح في يوتيوب</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </div>
    );
  }

  return (
    <a
      href={preview.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`ogc-link-card ${preview.provider}`}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      {preview.image && (
        <div className="ogc-link-thumb">
          <img
            src={preview.image}
            alt={preview.title}
            referrerPolicy="no-referrer"
            loading="lazy"
          />
        </div>
      )}
      <div className="ogc-link-card-body">
        <div className="ogc-link-card-kicker">
          <Globe size={11} />
          <span>{preview.domain}</span>
        </div>
        <div className="ogc-link-card-title">{preview.title}</div>
        {preview.description && <div className="ogc-link-card-desc">{preview.description}</div>}
      </div>
    </a>
  );
}
