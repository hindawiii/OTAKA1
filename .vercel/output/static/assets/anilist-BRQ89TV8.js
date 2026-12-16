const A="https://graphql.anilist.co";const p=new Map,u=new Map;async function i(t,a){const e=`${t}::${JSON.stringify(a??{})}`,r=Date.now(),o=p.get(e);if(o&&o.expiresAt>r)return o.data;if(typeof window<"u")try{const s=window.sessionStorage.getItem(`otk:ani:${e.length}:${e.slice(0,64)}`);if(s){const n=JSON.parse(s);if(n.key===e&&n.expiresAt>r)return p.set(e,{expiresAt:n.expiresAt,data:n.data}),n.data}}catch{}const f=u.get(e);if(f)return f;const l=(async()=>{const s=await fetch(A,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({query:t,variables:a})});if(!s.ok)throw new Error(`AniList ${s.status}`);const n=await s.json();if(n.errors)throw new Error(n.errors[0]?.message||"AniList error");const d=n.data,y=Date.now()+3e5;if(p.set(e,{expiresAt:y,data:d}),typeof window<"u")try{window.sessionStorage.setItem(`otk:ani:${e.length}:${e.slice(0,64)}`,JSON.stringify({key:e,expiresAt:y,data:d}))}catch{}return d})();u.set(e,l);try{return await l}finally{u.delete(e)}}const g=`
  id
  title { romaji english native }
  coverImage { large color }
  bannerImage
  averageScore
  episodes
  status
  format
  genres
  description(asHtml: false)
  startDate { year month day }
  nextAiringEpisode { airingAt episode timeUntilAiring }
  siteUrl
`;async function I(t=12){return(await i(`query ($perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, sort: TRENDING_DESC) { ${g} }
      }
    }`,{perPage:t})).Page.media}async function $(t=10){return(await i(`query ($perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC) { ${g} }
      }
    }`,{perPage:t})).Page.media.filter(e=>e.nextAiringEpisode)}async function h(t=12){const a=new Date,e=a.getMonth()+1,r=e<=3?"WINTER":e<=6?"SPRING":e<=9?"SUMMER":"FALL";return(await i(`query ($season: MediaSeason, $year: Int, $perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, season: $season, seasonYear: $year, sort: POPULARITY_DESC) { ${g} }
      }
    }`,{season:r,year:a.getFullYear(),perPage:t})).Page.media}async function m(t=12,a){return(await i(`query ($perPage: Int, $genre: String) {
      Page(page: 1, perPage: $perPage) {
        media(type: MANGA, sort: TRENDING_DESC, genre: $genre) { ${g} }
      }
    }`,{perPage:t,genre:a})).Page.media}function w(t){if(t<=0)return"بثّت";const a=Math.floor(t/86400),e=Math.floor(t%86400/3600),r=Math.floor(t%3600/60);return a>0?`${a}ي ${e}س`:e>0?`${e}س ${r}د`:`${r}د`}const c=new Map;async function P(t){if(c.has(t))return c.get(t)??null;try{const e=(await i(`query ($search: String) {
        Character(search: $search) {
          id
          name { full native }
          image { large medium }
          siteUrl
        }
      }`,{search:t})).Character||null;return c.set(t,e),e}catch{return c.set(t,null),null}}export{I as a,$ as b,P as c,h as d,m as e,w as f};
