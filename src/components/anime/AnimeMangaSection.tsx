import { Suspense, lazy, useEffect, useState } from "react";
import { BookmarkCheck, BookOpenCheck, Flame, Images, MonitorPlay, Quote } from "lucide-react";
import type { TrackingStatus } from "@/hooks/useUserLists";
import { LegalBadge, LoadingShimmer } from "./AnimeShared";
import NewsTab from "./NewsTab";
import "./anime-section.css";

const WatchTab = lazy(() => import("./WatchTab"));
const MangaTab = lazy(() => import("./MangaTab"));
const GalleryTab = lazy(() => import("./GalleryTab"));
const QuotesTab = lazy(() => import("./QuotesTab"));
const TrackingTab = lazy(() => import("./TrackingTab"));

const TABS = [
  { id: "news", label: "المستجدات", Icon: Flame },
  { id: "watch", label: "المشاهدة", Icon: MonitorPlay },
  { id: "manga", label: "المانجا", Icon: BookOpenCheck },
  { id: "quotes", label: "المقولات", Icon: Quote },
  { id: "gallery", label: "المعرض", Icon: Images },
  { id: "tracking", label: "قائمتي", Icon: BookmarkCheck },
] as const;

export type AnimeTabId = (typeof TABS)[number]["id"];

export default function AnimeMangaSection({
  initialTab,
  initialTrackingFilter,
}: {
  initialTab?: AnimeTabId;
  initialTrackingFilter?: TrackingStatus | "all";
}) {
  const [tab, setTab] = useState<AnimeTabId>(initialTab || "news");

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  return (
    <section className="ams-root" aria-label="قسم الأنمي والمانجا">
      <div className="ams-header">
        <div className="ams-header-top">
          <h2 className="ams-title">الأنمي والمانجا</h2>
          <LegalBadge />
        </div>
        <p className="ams-subtitle">مواعيد الحلقات، المقولات الموثقة، وقوائم المتابعة</p>

        <div className="ams-tabs" role="tablist" aria-label="أقسام الأنمي والمانجا">
          {TABS.map(({ id, label, Icon }) => {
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
                <span className="ams-tab-label">{label}</span>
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
          {tab === "news" && <NewsTab />}
          {tab === "watch" && <WatchTab />}
          {tab === "manga" && <MangaTab />}
          {tab === "quotes" && <QuotesTab />}
          {tab === "gallery" && <GalleryTab />}
          {tab === "tracking" && <TrackingTab initialFilter={initialTrackingFilter} />}
        </Suspense>
      </div>
    </section>
  );
}
