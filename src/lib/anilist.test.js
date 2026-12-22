import { expect, test } from "bun:test";
import {
  formatCountdown,
  getMediaOriginLabel,
  getMediaStatusLabel,
  getOfficialTrailerEmbedUrl,
  getOfficialTrailerThumbnail,
  isSafeExternalUrl,
  stripHtmlDescription,
} from "./anilist";

test("getOfficialTrailerEmbedUrl validates YouTube IDs safely and builds no-cookie embeds", () => {
  expect(getOfficialTrailerEmbedUrl({ id: "ZEkwCGJ3o7M", site: "youtube" })).toBe(
    "https://www.youtube-nocookie.com/embed/ZEkwCGJ3o7M?rel=0",
  );
  expect(getOfficialTrailerEmbedUrl({ id: "ZEkwCGJ3o7M", site: "YouTube" })).toBe(
    "https://www.youtube-nocookie.com/embed/ZEkwCGJ3o7M?rel=0",
  );
  // Reject non-YouTube or malformed IDs
  expect(getOfficialTrailerEmbedUrl({ id: "abc", site: "youtube" })).toBeNull();
  expect(getOfficialTrailerEmbedUrl({ id: "bad/id?x=1", site: "youtube" })).toBeNull();
  expect(getOfficialTrailerEmbedUrl({ id: "1234567", site: "dailymotion" })).toBeNull();
  expect(getOfficialTrailerEmbedUrl(null)).toBeNull();

  expect(getOfficialTrailerThumbnail({ id: "ZEkwCGJ3o7M", site: "youtube" })).toBe(
    "https://i.ytimg.com/vi/ZEkwCGJ3o7M/hqdefault.jpg",
  );
});

test("isSafeExternalUrl permits http(s) URLs only and blocks unsafe schemes", () => {
  expect(isSafeExternalUrl("https://anilist.co/anime/154587")).toBe(true);
  expect(isSafeExternalUrl("http://mangaplus.shueisha.co.jp")).toBe(true);
  expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false);
  expect(isSafeExternalUrl("data:text/html,<script>")).toBe(false);
  expect(isSafeExternalUrl("")).toBe(false);
  expect(isSafeExternalUrl(null)).toBe(false);
});

test("getMediaOriginLabel and getMediaStatusLabel localize Manga/Manhwa/Manhua and status cleanly", () => {
  expect(getMediaOriginLabel("KR", "MANGA", "ar")).toBe("مانهوا كورية");
  expect(getMediaOriginLabel("KR", "MANGA", "en")).toBe("Manhwa (KR)");
  expect(getMediaOriginLabel("CN", "MANGA", "ar")).toBe("مانهوا صينية");
  expect(getMediaOriginLabel("TW", "MANGA", "en")).toBe("Manhua (CN)");
  expect(getMediaOriginLabel("JP", "MANGA", "ar")).toBe("مانجا يابانية");
  expect(getMediaOriginLabel("JP", "NOVEL", "en")).toBe("Light Novel");

  expect(getMediaStatusLabel("RELEASING", "ar")).toBe("يعرض حالياً");
  expect(getMediaStatusLabel("FINISHED", "en")).toBe("Finished");
  expect(getMediaStatusLabel("NOT_YET_RELEASED", "en")).toBe("Upcoming");
});

test("stripHtmlDescription decodes entities and removes HTML tags cleanly", () => {
  const dirty = "<b>Hero</b> says &quot;Hello &amp; welcome!&quot;<br><br>Next arc.";
  expect(stripHtmlDescription(dirty)).toBe('Hero says "Hello & welcome!"\n\nNext arc.');
  expect(stripHtmlDescription(null)).toBe("");
});

test("formatCountdown formats bilingual time strings accurately", () => {
  expect(formatCountdown(0, "ar")).toBe("بثّت");
  expect(formatCountdown(0, "en")).toBe("Aired");
  expect(formatCountdown(90000, "en")).toBe("1d 1h");
  expect(formatCountdown(3700, "ar")).toBe("1س 1د");
});

test("localizeAnimeGenres, getMediaFormatLabel, and sortOfficialLinks localize & order cleanly", async () => {
  const mod = await import("./anilist");
  expect(mod.localizeAnimeGenres(["Action", "Mystery", "Drama"], "ar")).toEqual([
    "أكشن",
    "غموض",
    "دراما",
  ]);
  expect(mod.localizeAnimeGenres(["Action", "Mystery"], "en")).toEqual(["Action", "Mystery"]);
  expect(mod.getMediaFormatLabel("TV", "ar")).toBe("مسلسل TV");
  expect(mod.getMediaFormatLabel("TV_SHORT", "en")).toBe("TV SHORT");

  const sorted = mod.sortOfficialLinks([
    { site: "Bilibili TV", url: "https://bilibili.tv" },
    { site: "Crunchyroll", url: "https://crunchyroll.com" },
    { site: "Bad", url: "javascript:alert(1)" },
    { site: "Official Site", url: "https://example.com" },
  ]);
  expect(sorted.map((s) => s.site)).toEqual(["Official Site", "Crunchyroll", "Bilibili TV"]);
});

test("localizeRelationType, localizeStaffRole, localizeSeason, and getTopRankingLabel work cleanly", async () => {
  const mod = await import("./anilist");
  expect(mod.localizeRelationType("SEQUEL", "ar")).toBe("الجزء التالي");
  expect(mod.localizeRelationType("SOURCE", "en")).toBe("Source Material");

  expect(mod.localizeStaffRole("Original Creator", "ar")).toBe("المؤلف الأصلي");
  expect(mod.localizeStaffRole("Director", "ar")).toBe("المخرج");
  expect(mod.localizeStaffRole("Music", "en")).toBe("Music");

  expect(mod.localizeSeason("SPRING", 2025, "ar")).toBe("ربيع 2025");
  expect(mod.localizeSeason("FALL", 2024, "en")).toBe("Fall 2024");
  expect(mod.localizeSeason(null, null, "ar")).toBeNull();

  expect(
    mod.getTopRankingLabel(
      [
        { rank: 12, type: "POPULAR", allTime: true },
        { rank: 3, type: "RATED", allTime: true },
      ],
      "ar",
    ),
  ).toBe("#3 الأعلى تقييماً");
  expect(mod.getTopRankingLabel([], "en")).toBeNull();
});

test("searchExploreAnime filters local fallback gracefully when offline", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
  try {
    const mod = await import("./anilist");
    const res = await mod.searchExploreAnime({ search: "frieren", format: "TV" });
    expect(res.length).toBe(1);
    expect(res[0]?.id).toBe(154587);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("isPlaceholderMediaImage filters AniList default NO IMAGE assets cleanly", async () => {
  const mod = await import("./anilist");
  expect(
    mod.isPlaceholderMediaImage("https://s4.anilist.co/file/anilistcdn/staff/large/default.jpg"),
  ).toBe(true);
  expect(
    mod.isPlaceholderMediaImage(
      "https://s4.anilist.co/file/anilistcdn/character/medium/b123-abc.png",
    ),
  ).toBe(false);
  expect(mod.isPlaceholderMediaImage("")).toBe(true);
  expect(mod.isPlaceholderMediaImage(null)).toBe(true);
});

test("localizeSynopsisSourceNote converts English Source attributions cleanly in Arabic", async () => {
  const mod = await import("./anilist");
  expect(
    mod.localizeSynopsisSourceNote("قصة رائعة. (Source: Seven Seas Entertainment)", "ar"),
  ).toBe("قصة رائعة. (المصدر: Seven Seas Entertainment)");
  expect(mod.localizeSynopsisSourceNote("Great story. (Source: Seven Seas)", "en")).toBe(
    "Great story. (Source: Seven Seas)",
  );
});

test("buildThemeSearchLinks cleans numbering/episode suffixes and generates safe URLs", async () => {
  const mod = await import("./anilist");
  const links = mod.buildThemeSearchLinks(
    '1: "Yuusha" by YOASOBI (eps 1-16)',
    "Frieren: Beyond Journey's End",
  );
  expect(links.label).toBe('"Yuusha" by YOASOBI');
  expect(links.youtubeUrl.startsWith("https://www.youtube.com/results?search_query=")).toBe(true);
  expect(links.spotifyUrl.startsWith("https://open.spotify.com/search/")).toBe(true);
  expect(links.youtubeUrl).toContain("YOASOBI");
  expect(links.youtubeUrl).toContain("Frieren");
});

test("fetchAnimeThemes returns empty arrays safely for invalid IDs or offline failures", async () => {
  const mod = await import("./anilist");
  expect(await mod.fetchAnimeThemes(null)).toEqual({ openings: [], endings: [] });
  expect(await mod.fetchAnimeThemes(0)).toEqual({ openings: [], endings: [] });
  expect(await mod.fetchAnimeThemes(-5)).toEqual({ openings: [], endings: [] });

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
  try {
    expect(await mod.fetchAnimeThemes(52991)).toEqual({ openings: [], endings: [] });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("searchExploreAnime supports season/seasonYear and SCORE_DESC sorting in offline fallback", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
  try {
    const mod = await import("./anilist");
    const res = await mod.searchExploreAnime({
      sort: "SCORE_DESC",
      season: "FALL",
      seasonYear: 2023,
    });
    expect(res.length).toBeGreaterThan(0);
    for (let i = 1; i < res.length; i++) {
      expect(res[i - 1].averageScore ?? 0).toBeGreaterThanOrEqual(res[i].averageScore ?? 0);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("sortOfficialLinks deduplicates repeated platform sites and normalizes Twitter to X", async () => {
  const mod = await import("./anilist");
  const deduped = mod.sortOfficialLinks([
    { site: "Official Site", url: "https://jp.example.com" },
    { site: "Official Site", url: "https://en.example.com" },
    { site: "YouTube", url: "https://youtube.com/a" },
    { site: "YouTube", url: "https://youtube.com/b" },
    { site: "Twitter", url: "https://x.com/show" },
  ]);
  expect(deduped.map((l) => l.site)).toEqual(["Official Site", "YouTube", "Twitter"]);
  expect(mod.getPlatformDisplayName("Twitter")).toBe("X");
  expect(mod.getPlatformDisplayName("Crunchyroll")).toBe("Crunchyroll");
});

test("localizeStaffRole handles episode ranges, Original Story, and Editing in Arabic", async () => {
  const mod = await import("./anilist");
  expect(mod.localizeStaffRole("Director (eps 1-278)", "ar")).toBe("المخرج (ح 1-278)");
  expect(mod.localizeStaffRole("Editing (eps 204-345)", "ar")).toBe("المونتاج (ح 204-345)");
  expect(mod.localizeStaffRole("Original Story", "ar")).toBe("المؤلف الأصلي");
  expect(mod.localizeStaffRole("Director (eps 1-278)", "en")).toBe("Director (eps 1-278)");
});

test("sortRelationsByPriority places core timeline works before side stories", async () => {
  const mod = await import("./anilist");
  const sorted = mod.sortRelationsByPriority([
    { id: 1, relationType: "SIDE_STORY", node: { id: 10 } },
    { id: 2, relationType: "SEQUEL", node: { id: 11 } },
    { id: 3, relationType: "SOURCE", node: { id: 12 } },
    { id: 4, relationType: "PREQUEL", node: { id: 13 } },
  ]);
  expect(sorted.map((e) => e.relationType)).toEqual(["PREQUEL", "SEQUEL", "SOURCE", "SIDE_STORY"]);
});

test("formatStreamingEpisodeTitle localizes Episode prefix cleanly in Arabic", async () => {
  const mod = await import("./anilist");
  expect(mod.formatStreamingEpisodeTitle("Episode 123 - That Looks Croc-ish!", 0, "ar")).toBe(
    "ح 123 · That Looks Croc-ish!",
  );
  expect(mod.formatStreamingEpisodeTitle("Episode 12", 0, "en")).toBe("Episode 12");
});

test("resolveAnimeSearchAlias maps Arabic titles cleanly while leaving English untouched", async () => {
  const mod = await import("./anilist");
  expect(mod.resolveAnimeSearchAlias("ون بيس")).toBe("One Piece");
  expect(mod.resolveAnimeSearchAlias("هجوم العمالقة")).toBe("Attack on Titan");
  expect(mod.resolveAnimeSearchAlias("فريرين")).toBe("Frieren");
  expect(mod.resolveAnimeSearchAlias("سولو ليفلينج")).toBe("Solo Leveling");
  expect(mod.resolveAnimeSearchAlias("Vinland Saga")).toBe("Vinland Saga");
  expect(mod.resolveAnimeSearchAlias("")).toBe("");
});

test("buildWatchOrderChain builds prequel -> current -> sequel chain and omits empty chains", async () => {
  const mod = await import("./anilist");
  const chain = mod.buildWatchOrderChain({ id: 2, title: "Part 2", format: "TV" }, [
    { id: 10, relationType: "SIDE_STORY", node: { id: 9, title: { romaji: "OVA" } } },
    { id: 11, relationType: "SEQUEL", node: { id: 3, title: { english: "Part 3" } } },
    { id: 12, relationType: "PREQUEL", node: { id: 1, title: { english: "Part 1" } } },
  ]);
  expect(chain.map((s) => `${s.role}:${s.id}`)).toEqual(["prequel:1", "current:2", "sequel:3"]);

  const empty = mod.buildWatchOrderChain({ id: 2, title: "Standalone" }, [
    { id: 10, relationType: "SIDE_STORY", node: { id: 9, title: { romaji: "OVA" } } },
  ]);
  expect(empty).toEqual([]);
});

test("fetchAnimeNews and fetchAnimeByStudio fall back gracefully when offline", async () => {
  const mod = await import("./anilist");
  expect(await mod.fetchAnimeNews(null)).toEqual([]);

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
  try {
    expect(await mod.fetchAnimeNews(21)).toEqual([]);
    const madhouse = await mod.fetchAnimeByStudio("MADHOUSE");
    expect(madhouse.length).toBeGreaterThan(0);
    expect(madhouse[0]?.id).toBe(154587);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
