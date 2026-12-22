import { Suspense, lazy, useEffect, useState } from "react";
import { BookmarkCheck, BookOpenCheck, Flame, Images, MonitorPlay, Quote } from "lucide-react";
import type { TrackingStatus } from "@/hooks/useUserLists";
import { useI18n } from "@/lib/i18n";
import { LegalBadge, LoadingShimmer } from "./AnimeShared";
import NewsTab from "./NewsTab";
import "./anime-section.css";

const WatchTab = lazy(() => import("./WatchTab"));
const MangaTab = lazy(() => import("./MangaTab"));
const GalleryTab = lazy(() => import("./GalleryTab"));
const QuotesTab = lazy(() => import("./QuotesTab"));
const TrackingTab = lazy(() => import("./TrackingTab"));

const TABS = [
  { id: "news", Icon: Flame },
  { id: "watch", Icon: MonitorPlay },
  { id: "manga", Icon: BookOpenCheck },
  { id: "quotes", Icon: Quote },
  { id: "gallery", Icon: Images },
  { id: "tracking", Icon: BookmarkCheck },
] as const;

export type AnimeTabId = (typeof TABS)[number]["id"];

export default function AnimeMangaSection({
  initialTab,
  initialTrackingFilter,
  focusKey,
}: {
  initialTab?: AnimeTabId;
  initialTrackingFilter?: TrackingStatus | "all";
  focusKey?: number;
}) {
  const { dict } = useI18n();
  const [tab, setTab] = useState<AnimeTabId>(initialTab || "news");
  const [studioFilter, setStudioFilter] = useState<string>("");

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab, focusKey]);

  const handleSelectStudio = (studioName: string) => {
    const clean = studioName.trim();
    if (!clean) return;
    setStudioFilter(clean);
    setTab("watch");
  };

  return (
    <section className="ams-root" aria-label={dict.anime.sectionAria}>
      <div className="ams-header">
        <div className="ams-header-top">
          <h2 className="ams-title">{dict.anime.title}</h2>
          <LegalBadge />
        </div>
        <p className="ams-subtitle">{dict.anime.subtitle}</p>

        <div className="ams-tabs otk-scroll-rail" role="tablist" aria-label={dict.anime.tabsAria}>
          {TABS.map(({ id, Icon }) => {
            const isSelected = tab === id;
            return (
              <button
                key={id}
                id={`ams-tab-${id}`}
                type="button"
                className={`ams-tab ${isSelected ? "active" : ""}`}
                onClick={() => setTab(id)}
                role="tab"
                aria-selected={isSelected}
                aria-controls={`ams-panel-${id}`}
              >
                <Icon size={16} aria-hidden="true" />
                <span className="ams-tab-label">{dict.anime.tabs[id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="ams-body"
        id={`ams-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`ams-tab-${tab}`}
      >
        <Suspense fallback={<LoadingShimmer count={4} />}>
          {tab === "news" && <NewsTab onSelectStudio={handleSelectStudio} />}
          {tab === "watch" && (
            <WatchTab
              initialStudio={studioFilter}
              onClearStudio={() => setStudioFilter("")}
              onSelectStudio={handleSelectStudio}
            />
          )}
          {tab === "manga" && <MangaTab />}
          {tab === "quotes" && <QuotesTab />}
          {tab === "gallery" && <GalleryTab />}
          {tab === "tracking" && (
            <TrackingTab initialFilter={initialTrackingFilter} focusKey={focusKey} />
          )}
        </Suspense>
      </div>
    </section>
  );
}
