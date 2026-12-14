// Runtime-agnostic (Cloudflare Workers + Node 18+ + Browser) Knowledge Panel lookup & image proxy helpers.
// Uses Web Standards only (fetch, URL, AbortController, DecompressionStream, TextDecoder) — zero Node built-ins.

export interface KnowledgePanelEntity {
  id: string;
  name: string;
  description: string;
  detailedDescription?: string;
  types: string[];
  kgmid: string | null;
  wikidataId: string | null;
  hasKnowledgePanel: boolean;
  confidence: "high" | "medium" | "low";
  score: number | null;
  scoreScale?: "kg_api" | "strength_100";
  imageUrl: string | null;
  officialWebsite: string | null;
  wikipediaUrl: string | null;
  googleSearchUrl: string;
  socialHandles: {
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
  source: "google_kg" | "wikidata";
}

export interface KnowledgePanelSearchPayload {
  query: string;
  filter: string;
  databaseUsed: "google_kg" | "wikidata";
  totalFound: number;
  hasVerifiedKgMatch: boolean;
  entities: KnowledgePanelEntity[];
}

export const ALLOWED_ENTITY_FILTERS = new Set([
  "all",
  "person",
  "organization",
  "creative",
]);

export const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

export const WIKI_USER_AGENT =
  "NotoriousDigitalMedia/1.0 (https://notoriousdigitalmedia.com)";

export const ALLOWED_IMAGE_HOSTS = new Set([
  "encrypted-tbn0.gstatic.com",
  "encrypted-tbn1.gstatic.com",
  "encrypted-tbn2.gstatic.com",
  "encrypted-tbn3.gstatic.com",
  "t0.gstatic.com",
  "t1.gstatic.com",
  "t2.gstatic.com",
  "t3.gstatic.com",
  "lh3.googleusercontent.com",
  "lh4.googleusercontent.com",
  "lh5.googleusercontent.com",
  "lh6.googleusercontent.com",
  "upload.wikimedia.org",
  "thumb.wikimedia.org",
  "commons.wikimedia.org",
  "www.google.com",
]);

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 6500
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function sanitizeHttpUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const trimmed = raw.trim();
    const normalized = trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;
    const parsed = new URL(normalized);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function isAllowedImageUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password || parsed.port) return null;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_IMAGE_HOSTS.has(host)) return null;
    if (host === "www.google.com" && parsed.pathname !== "/s2/favicons") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function toProxiedImageUrl(raw?: string | null): string | null {
  const sanitized = sanitizeHttpUrl(raw);
  if (!sanitized) return null;
  const httpsUrl = sanitized.startsWith("http://")
    ? `https://${sanitized.slice("http://".length)}`
    : sanitized;
  if (isAllowedImageUrl(httpsUrl)) {
    return `/api/knowledge-panel/image?url=${encodeURIComponent(httpsUrl)}`;
  }
  return sanitized;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function decodeBase64UrlToBytes(input: string): Uint8Array {
  const padded =
    input.replace(/-/g, "+").replace(/_/g, "/") +
    "=".repeat((4 - (input.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function inflateZlibBytes(compressed: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === "undefined") return null;
  for (const format of ["deflate", "deflate-raw"] as const) {
    try {
      const ds = new DecompressionStream(format);
      const writer = ds.writable.getWriter();
      await writer.write(compressed as BufferSource);
      await writer.close();
      const ab = await new Response(ds.readable).arrayBuffer();
      if (ab.byteLength > 0) {
        return new Uint8Array(ab);
      }
    } catch {
      // Try next format
    }
  }
  return null;
}

export async function extractKgmidFromGsssp(gsSsp: string): Promise<string | null> {
  try {
    const compressed = decodeBase64UrlToBytes(gsSsp);
    const buf = await inflateZlibBytes(compressed);
    if (!buf) return null;

    const decoder = new TextDecoder("utf-8", { fatal: false });
    for (let i = 0; i < buf.length - 4; i++) {
      const len = buf[i];
      if (len >= 5 && len <= 40 && i + 1 + len <= buf.length) {
        const slice = decoder.decode(buf.subarray(i + 1, i + 1 + len));
        if (/^\/[gm]\/[a-z0-9_]+$/i.test(slice)) {
          return slice;
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

function isRelevantToQuery(query: string, title: string, subtitle: string): boolean {
  const cleanQuery = query.toLowerCase().trim();
  const hay = `${title} ${subtitle}`.toLowerCase();
  if (hay.includes(cleanQuery)) return true;

  const stop = new Set([
    "the",
    "a",
    "an",
    "of",
    "and",
    "in",
    "on",
    "for",
    "to",
    "inc",
    "llc",
    "ltd",
    "co",
    "by",
  ]);
  const qTokens = cleanQuery
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stop.has(w));

  if (qTokens.length === 0) return hay.includes(cleanQuery);

  const matched = qTokens.filter((token) => hay.includes(token)).length;
  return matched >= Math.ceil(qTokens.length * 0.7);
}

function inferTypesFromSubtitle(subtitle: string): string[] {
  const lower = subtitle.toLowerCase();
  if (!lower || lower === "topic") return ["Entity"];
  if (
    /\b(entrepreneur|investor|youtuber|singer|composer|actor|actress|author|founder|ceo|businessman|businesswoman|politician|athlete|musician|rapper|dj|artist|creator|influencer|director|journalist|writer|speaker|coach|model|comedian|chef|player|boxer|fighter|doctor|professor)\b/.test(
      lower
    )
  ) {
    return ["Person"];
  }
  if (
    /\b(company|corporation|organization|brand|startup|agency|firm|enterprise|inc|llc|bank|university|school|club|team|airline|restaurant|studio|network|media|publisher|group|foundation)\b/.test(
      lower
    )
  ) {
    return ["Organization"];
  }
  if (
    /\b(book|novel|film|movie|album|song|podcast|series|show|episode|game|software|app|band|musical group|magazine|newspaper|website)\b/.test(
      lower
    )
  ) {
    return ["Creative Work"];
  }
  return [subtitle.split("·")[0].trim() || "Entity"];
}

function mapWikidataInstanceTypes(claims: Record<string, any>): string[] {
  const p31 = claims?.P31;
  if (!Array.isArray(p31)) return [];
  const typeMap: Record<string, string> = {
    Q5: "Person",
    Q4830453: "Business",
    Q783794: "Company",
    Q43229: "Organization",
    Q891723: "Public Company",
    Q6881511: "Enterprise",
    Q167270: "Trademark",
    Q431289: "Brand",
    Q215380: "Musical Group",
    Q11424: "Film",
    Q5398426: "Television Series",
    Q7725634: "Literary Work",
    Q35127: "Website",
    Q7397: "Software",
    Q3918: "University",
    Q515: "City",
    Q6256: "Country",
    Q476028: "Sports Club",
    Q163740: "Nonprofit Organization",
    Q11032: "Newspaper",
    Q41298: "Magazine",
    Q15416: "Television Program",
    Q482994: "Album",
  };
  const found = new Set<string>();
  for (const stmt of p31) {
    const qid = stmt?.mainsnak?.datavalue?.value?.id;
    if (qid && typeMap[qid]) {
      found.add(typeMap[qid]);
    }
  }
  return Array.from(found);
}

function extractFirstClaimString(claims: Record<string, any>, prop: string): string | null {
  const list = claims?.[prop];
  if (!Array.isArray(list) || list.length === 0) return null;
  for (const stmt of list) {
    const val = stmt?.mainsnak?.datavalue?.value;
    if (typeof val === "string" && val.trim()) {
      return val.trim();
    }
  }
  return null;
}

export function matchesEntityFilter(
  types: string[],
  description: string,
  filter: string
): boolean {
  if (filter === "all") return true;
  const joined = `${types.join(" ")} ${description}`.toLowerCase();
  if (filter === "person") {
    return (
      types.some((t) => t.toLowerCase() === "person") ||
      /\b(founder|ceo|actor|actress|singer|author|musician|entrepreneur|investor|athlete|politician|youtuber|creator|businessperson|businessman|businesswoman|executive|journalist|artist|director|composer|rapper|speaker)\b/.test(
        joined
      )
    );
  }
  if (filter === "organization") {
    return (
      types.some((t) =>
        [
          "business",
          "company",
          "organization",
          "corporation",
          "public company",
          "enterprise",
          "brand",
          "nonprofit organization",
          "university",
          "sports club",
        ].includes(t.toLowerCase())
      ) ||
      /\b(company|corporation|organization|brand|startup|agency|firm|enterprise|inc\.|llc|studio|network|media|financial services)\b/.test(
        joined
      )
    );
  }
  if (filter === "creative") {
    return (
      types.some((t) =>
        [
          "creative work",
          "film",
          "television series",
          "literary work",
          "album",
          "musical group",
          "software",
          "website",
          "magazine",
          "newspaper",
          "book",
          "creativework",
          "tvseries",
        ].includes(t.toLowerCase())
      ) ||
      /\b(film|movie|book|novel|album|song|series|show|episode|game|podcast|band|website|software|app)\b/.test(
        joined
      )
    );
  }
  return true;
}

async function searchGoogleLiveGws(query: string): Promise<KnowledgePanelEntity[]> {
  try {
    const url = new URL("https://www.google.com/complete/search");
    url.searchParams.set("client", "gws-wiz");
    url.searchParams.set("hl", "en");
    url.searchParams.set("gl", "us");
    url.searchParams.set("q", query);

    const res = await fetchWithTimeout(
      url.toString(),
      {
        headers: {
          "User-Agent": BROWSER_USER_AGENT,
          Accept: "*/*",
        },
      },
      6500
    );

    if (!res.ok) return [];
    const text = await res.text();
    const match = text.match(/window\.google\.ac\.h\((.*)\)$/s);
    if (!match) return [];

    const parsed = JSON.parse(match[1]);
    const items = Array.isArray(parsed?.[0]) ? parsed[0] : [];
    const entities: KnowledgePanelEntity[] = [];

    for (const item of items) {
      if (!Array.isArray(item) || !item[3] || typeof item[3] !== "object") continue;
      const meta = item[3];
      const gsSsp = typeof meta?.zp?.gs_ssp === "string" ? meta.zp.gs_ssp : null;
      if (!gsSsp) continue;

      const kgmid = await extractKgmidFromGsssp(gsSsp);
      if (!kgmid) continue;

      const rawName =
        typeof meta.zh === "string" && meta.zh.trim() ? meta.zh : String(item[0] || query);
      const name = decodeHtmlEntities(rawName);
      const subtitle = typeof meta.zi === "string" ? decodeHtmlEntities(meta.zi) : "";
      const imageUrl = sanitizeHttpUrl(meta.zs);

      if (!isRelevantToQuery(query, name, subtitle)) continue;

      entities.push({
        id: kgmid,
        name,
        description: subtitle || "Google Knowledge Panel Entity",
        types: inferTypesFromSubtitle(subtitle),
        kgmid,
        wikidataId: null,
        hasKnowledgePanel: true,
        confidence: "high",
        score: null,
        imageUrl,
        officialWebsite: null,
        wikipediaUrl: null,
        googleSearchUrl: `https://www.google.com/search?kgmid=${encodeURIComponent(kgmid)}`,
        socialHandles: {},
        source: "google_kg",
      });
    }

    return entities;
  } catch {
    return [];
  }
}

async function searchGoogleTrendsKg(query: string): Promise<KnowledgePanelEntity[]> {
  try {
    const url = new URL(
      `https://trends.google.com/trends/api/autocomplete/${encodeURIComponent(query)}`
    );
    url.searchParams.set("hl", "en-US");

    const res = await fetchWithTimeout(
      url.toString(),
      {
        headers: {
          "User-Agent": BROWSER_USER_AGENT,
          Accept: "application/json, text/plain, */*",
        },
      },
      6500
    );

    if (!res.ok) return [];
    const text = await res.text();
    const cleaned = text.replace(/^\)\]\}\x27,?\s*/, "");
    const data = JSON.parse(cleaned);
    const topics = Array.isArray(data?.default?.topics) ? data.default.topics : [];

    const entities: KnowledgePanelEntity[] = [];
    for (const topic of topics) {
      const mid = typeof topic?.mid === "string" ? topic.mid.trim() : "";
      if (!/^\/[gm]\/[a-z0-9_]+$/i.test(mid)) continue;

      const name = typeof topic?.title === "string" ? decodeHtmlEntities(topic.title) : "";
      const subtitle = typeof topic?.type === "string" ? decodeHtmlEntities(topic.type) : "";
      if (!name) continue;
      if (!isRelevantToQuery(query, name, subtitle)) continue;

      const isGenericTopic = subtitle.toLowerCase() === "topic";

      entities.push({
        id: mid,
        name,
        description: isGenericTopic ? "Google Knowledge Graph Entity" : subtitle,
        types: inferTypesFromSubtitle(subtitle),
        kgmid: mid,
        wikidataId: null,
        hasKnowledgePanel: true,
        confidence: isGenericTopic ? "medium" : "high",
        score: null,
        imageUrl: null,
        officialWebsite: null,
        wikipediaUrl: null,
        googleSearchUrl: `https://www.google.com/search?kgmid=${encodeURIComponent(mid)}`,
        socialHandles: {},
        source: "google_kg",
      });
    }

    return entities;
  } catch {
    return [];
  }
}

async function searchGoogleKnowledgeGraphApi(
  query: string,
  filter: string,
  limit: number,
  apiKey: string
): Promise<KnowledgePanelEntity[]> {
  const url = new URL("https://kgsearch.googleapis.com/v1/entities:search");
  url.searchParams.set("query", query);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("key", apiKey);

  if (filter === "person") url.searchParams.append("types", "Person");
  if (filter === "organization") url.searchParams.append("types", "Organization");
  if (filter === "creative") url.searchParams.append("types", "CreativeWork");

  const response = await fetchWithTimeout(
    url.toString(),
    { headers: { Accept: "application/json" } },
    7000
  );

  if (!response.ok) {
    throw new Error(`Google KG API returned status ${response.status}`);
  }

  const data: any = await response.json();
  const elements = Array.isArray(data?.itemListElement) ? data.itemListElement : [];

  return elements
    .map((item: any): KnowledgePanelEntity | null => {
      const res = item?.result;
      if (!res || !res.name) return null;

      const rawId: string = typeof res["@id"] === "string" ? res["@id"] : "";
      const kgmid = rawId.startsWith("kg:") ? rawId.slice(3) : rawId || null;
      const types: string[] = Array.isArray(res["@type"])
        ? res["@type"].filter((t: any) => typeof t === "string" && t !== "Thing")
        : [];
      const score = typeof item?.resultScore === "number" ? Math.round(item.resultScore) : null;
      const detailedUrl = sanitizeHttpUrl(res?.detailedDescription?.url);
      const wikipediaUrl =
        detailedUrl && detailedUrl.includes("wikipedia.org") ? detailedUrl : null;
      const officialWebsite = sanitizeHttpUrl(res?.url);
      const imageUrl = sanitizeHttpUrl(res?.image?.contentUrl);
      const googleSearchUrl = kgmid
        ? `https://www.google.com/search?kgmid=${encodeURIComponent(kgmid)}`
        : `https://www.google.com/search?q=${encodeURIComponent(res.name)}`;

      return {
        id: kgmid || `kg-${res.name}`,
        name: String(res.name),
        description: typeof res.description === "string" ? res.description : types[0] || "Entity",
        detailedDescription:
          typeof res?.detailedDescription?.articleBody === "string"
            ? res.detailedDescription.articleBody
            : undefined,
        types: types.length > 0 ? types : ["Entity"],
        kgmid,
        wikidataId: null,
        hasKnowledgePanel: Boolean(kgmid),
        confidence: score !== null && score >= 100 ? "high" : kgmid ? "medium" : "low",
        score,
        scoreScale: score !== null ? "kg_api" : undefined,
        imageUrl,
        officialWebsite,
        wikipediaUrl,
        googleSearchUrl,
        socialHandles: {},
        source: "google_kg",
      };
    })
    .filter((e: KnowledgePanelEntity | null): e is KnowledgePanelEntity => e !== null);
}

export async function searchWikidataKnowledgeGraph(
  query: string,
  limit: number,
  options?: { browserCors?: boolean }
): Promise<KnowledgePanelEntity[]> {
  try {
    const searchUrl = new URL("https://www.wikidata.org/w/api.php");
    searchUrl.searchParams.set("action", "wbsearchentities");
    searchUrl.searchParams.set("search", query);
    searchUrl.searchParams.set("language", "en");
    searchUrl.searchParams.set("uselang", "en");
    searchUrl.searchParams.set("type", "item");
    searchUrl.searchParams.set("limit", String(Math.min(limit + 2, 10)));
    searchUrl.searchParams.set("format", "json");
    if (options?.browserCors) {
      searchUrl.searchParams.set("origin", "*");
    }

    const headers: Record<string, string> = { Accept: "application/json" };
    if (!options?.browserCors) {
      headers["User-Agent"] = WIKI_USER_AGENT;
    }

    const searchRes = await fetchWithTimeout(searchUrl.toString(), { headers }, 6500);
    if (!searchRes.ok) return [];

    const searchData: any = await searchRes.json();
    const hits = Array.isArray(searchData?.search) ? searchData.search : [];
    if (hits.length === 0) return [];

    const qids: string[] = hits
      .map((h: any) => h?.id)
      .filter((id: any): id is string => typeof id === "string" && /^Q\d+$/.test(id));
    if (qids.length === 0) return [];

    const entitiesUrl = new URL("https://www.wikidata.org/w/api.php");
    entitiesUrl.searchParams.set("action", "wbgetentities");
    entitiesUrl.searchParams.set("ids", qids.join("|"));
    entitiesUrl.searchParams.set("props", "labels|descriptions|claims|sitelinks");
    entitiesUrl.searchParams.set("languages", "en");
    entitiesUrl.searchParams.set("format", "json");
    if (options?.browserCors) {
      entitiesUrl.searchParams.set("origin", "*");
    }

    const entitiesRes = await fetchWithTimeout(entitiesUrl.toString(), { headers }, 6500);
    if (!entitiesRes.ok) return [];

    const entitiesData: any = await entitiesRes.json();
    const entitiesMap = entitiesData?.entities || {};
    const parsed: KnowledgePanelEntity[] = [];

    for (const hit of hits) {
      const qid = hit?.id;
      const entity = entitiesMap[qid];
      if (!entity) continue;

      const claims = entity.claims || {};
      const name: string = entity?.labels?.en?.value || hit?.label || query;
      const description: string = entity?.descriptions?.en?.value || hit?.description || "";

      const googleKgId = extractFirstClaimString(claims, "P2671");
      const freebaseId = extractFirstClaimString(claims, "P646");
      const kgmid = googleKgId || freebaseId || null;

      const types = mapWikidataInstanceTypes(claims);
      const enwikiTitle: string | undefined = entity?.sitelinks?.enwiki?.title;
      const wikipediaUrl = enwikiTitle
        ? `https://en.wikipedia.org/wiki/${encodeURIComponent(enwikiTitle.replace(/ /g, "_"))}`
        : null;

      const rawWebsite = extractFirstClaimString(claims, "P856");
      const officialWebsite = sanitizeHttpUrl(rawWebsite);

      const imageFilename =
        extractFirstClaimString(claims, "P18") || extractFirstClaimString(claims, "P154");
      const imageUrl = imageFilename
        ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(
            imageFilename
          )}?width=320`
        : null;

      const instagram = extractFirstClaimString(claims, "P2003") || undefined;
      const twitter = extractFirstClaimString(claims, "P2002") || undefined;
      const youtube = extractFirstClaimString(claims, "P2397") || undefined;

      const hasKnowledgePanel = Boolean(kgmid);
      const confidence: "high" | "medium" | "low" =
        kgmid && wikipediaUrl ? "high" : kgmid || wikipediaUrl ? "medium" : "low";

      const googleSearchUrl = kgmid
        ? `https://www.google.com/search?kgmid=${encodeURIComponent(kgmid)}`
        : `https://www.google.com/search?q=${encodeURIComponent(name)}`;

      parsed.push({
        id: kgmid || qid,
        name,
        description: description || (types[0] ? `${types[0]} entity` : "Knowledge Graph Entity"),
        types: types.length > 0 ? types : ["Entity"],
        kgmid,
        wikidataId: qid,
        hasKnowledgePanel,
        confidence,
        score: null,
        imageUrl,
        officialWebsite,
        wikipediaUrl,
        googleSearchUrl,
        socialHandles: {
          ...(instagram ? { instagram } : {}),
          ...(twitter ? { twitter } : {}),
          ...(youtube ? { youtube } : {}),
        },
        source: "wikidata",
      });
    }

    return parsed;
  } catch {
    return [];
  }
}

export async function runKnowledgePanelSearch(params: {
  query: string;
  filter?: string;
  limit?: number;
  googleKgApiKey?: string;
  proxyImages?: boolean;
}): Promise<KnowledgePanelSearchPayload> {
  const rawQuery = params.query.trim();
  const rawFilter = (params.filter || "all").trim().toLowerCase();
  const filter = ALLOWED_ENTITY_FILTERS.has(rawFilter) ? rawFilter : "all";
  const limit = Number.isFinite(params.limit)
    ? Math.min(Math.max(Number(params.limit), 1), 12)
    : 8;
  const googleKgApiKey = (params.googleKgApiKey || "").trim();
  const proxyImages = params.proxyImages !== false;

  const [gwsResults, trendsResults, wikidataResults, officialKgResults] = await Promise.all([
    searchGoogleLiveGws(rawQuery),
    searchGoogleTrendsKg(rawQuery),
    searchWikidataKnowledgeGraph(rawQuery, limit),
    googleKgApiKey
      ? searchGoogleKnowledgeGraphApi(rawQuery, filter, limit, googleKgApiKey).catch(() => [])
      : Promise.resolve([]),
  ]);

  const byKgmid = new Map<string, KnowledgePanelEntity>();
  const nonKgEntities: KnowledgePanelEntity[] = [];

  const mergeInto = (target: KnowledgePanelEntity, incoming: KnowledgePanelEntity) => {
    if (!target.imageUrl && incoming.imageUrl) target.imageUrl = incoming.imageUrl;
    if (!target.wikipediaUrl && incoming.wikipediaUrl) target.wikipediaUrl = incoming.wikipediaUrl;
    if (!target.officialWebsite && incoming.officialWebsite)
      target.officialWebsite = incoming.officialWebsite;
    if (!target.wikidataId && incoming.wikidataId) target.wikidataId = incoming.wikidataId;
    if (!target.detailedDescription && incoming.detailedDescription)
      target.detailedDescription = incoming.detailedDescription;
    if (target.score === null && incoming.score !== null) target.score = incoming.score;
    if (
      (target.description === "Google Knowledge Panel Entity" ||
        target.description === "Google Knowledge Graph Entity") &&
      incoming.description &&
      incoming.description !== "Google Knowledge Graph Entity" &&
      incoming.description !== "Google Knowledge Panel Entity"
    ) {
      target.description = incoming.description;
    }
    if (target.types[0] === "Entity" && incoming.types[0] && incoming.types[0] !== "Entity") {
      target.types = incoming.types;
    }
    target.socialHandles = { ...incoming.socialHandles, ...target.socialHandles };
    if (incoming.confidence === "high") target.confidence = "high";
  };

  const addEntity = (item: KnowledgePanelEntity) => {
    if (item.kgmid) {
      const key = item.kgmid.toLowerCase();
      const existing = byKgmid.get(key);
      if (existing) {
        mergeInto(existing, item);
      } else {
        byKgmid.set(key, { ...item });
      }
    } else {
      const normName = item.name.toLowerCase().trim();
      let matched = false;
      for (const existing of byKgmid.values()) {
        if (existing.name.toLowerCase().trim() === normName) {
          mergeInto(existing, item);
          matched = true;
          break;
        }
      }
      if (!matched) {
        nonKgEntities.push(item);
      }
    }
  };

  for (const item of officialKgResults) addEntity(item);
  for (const item of gwsResults) addEntity(item);
  for (const item of trendsResults) addEntity(item);
  for (const item of wikidataResults) addEntity(item);

  let combined = [...byKgmid.values(), ...nonKgEntities];
  combined = combined.filter((item) => matchesEntityFilter(item.types, item.description, filter));

  const lowerQuery = rawQuery.toLowerCase();
  const rankScore = (e: KnowledgePanelEntity) => {
    let s = 0;
    if (e.hasKnowledgePanel) s += 100;
    if (e.name.toLowerCase() === lowerQuery) s += 40;
    else if (e.name.toLowerCase().startsWith(lowerQuery)) s += 20;
    if (e.imageUrl) s += 25;
    if (
      e.description &&
      e.description !== "Google Knowledge Graph Entity" &&
      e.description !== "Google Knowledge Panel Entity"
    ) {
      s += 20;
    }
    if (e.wikipediaUrl) s += 15;
    if (e.officialWebsite) s += 8;
    if (e.confidence === "high") s += 10;
    return s;
  };

  combined.sort((a, b) => rankScore(b) - rankScore(a));
  const topResults = combined.slice(0, limit);

  const primaryGwsKgmids = new Set(
    gwsResults.map((item) => item.kgmid?.toLowerCase()).filter(Boolean) as string[]
  );

  await Promise.all(
    topResults.map(async (item) => {
      if (!item.wikipediaUrl || (item.detailedDescription && item.imageUrl)) return;
      try {
        const titleSegment = item.wikipediaUrl.split("/wiki/")[1];
        if (!titleSegment) return;
        const summaryRes = await fetchWithTimeout(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${titleSegment}`,
          { headers: { Accept: "application/json", "User-Agent": WIKI_USER_AGENT } },
          3500
        );
        if (!summaryRes.ok) return;
        const summaryData: any = await summaryRes.json();
        if (
          !item.detailedDescription &&
          typeof summaryData?.extract === "string" &&
          summaryData.extract.trim()
        ) {
          item.detailedDescription = summaryData.extract.trim();
        }
        if (!item.imageUrl && summaryData?.thumbnail?.source) {
          item.imageUrl = sanitizeHttpUrl(summaryData.thumbnail.source);
        }
      } catch {
        // Non-blocking enrichment
      }
    })
  );

  const normalizeTitle = (s: string) =>
    s
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .toLowerCase()
      .trim();

  const missingImageItems = topResults.filter((item) => !item.imageUrl).slice(0, 6);
  if (missingImageItems.length > 0) {
    await Promise.all(
      missingImageItems.map(async (item) => {
        try {
          const baseTitle = item.name
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u201C\u201D]/g, '"')
            .split(":")[0]
            .replace(/^\$+/, "")
            .trim();
          const isSameAsMainQuery = normalizeTitle(baseTitle) === normalizeTitle(lowerQuery);
          const hasUsefulDesc =
            item.description &&
            item.description !== "Google Knowledge Graph Entity" &&
            item.description !== "Google Knowledge Panel Entity" &&
            item.description !== "Knowledge Graph Entity";

          const lookupQuery =
            isSameAsMainQuery && hasUsefulDesc
              ? `${baseTitle} ${item.description.split("(")[0].trim()}`
              : baseTitle;

          if (!lookupQuery || lookupQuery.length < 2) return;

          const hits = await searchGoogleLiveGws(lookupQuery);
          const targetNorm = normalizeTitle(item.name);
          const match =
            hits.find(
              (h) =>
                Boolean(h.imageUrl) &&
                Boolean(item.kgmid && h.kgmid) &&
                h.kgmid!.toLowerCase() === item.kgmid!.toLowerCase()
            ) ||
            (!isSameAsMainQuery
              ? hits.find(
                  (h) => Boolean(h.imageUrl) && normalizeTitle(h.name) === targetNorm
                )
              : undefined);
          if (match?.imageUrl) {
            item.imageUrl = match.imageUrl;
          }
        } catch {
          // Non-blocking enrichment
        }
      })
    );
  }

  for (const item of topResults) {
    if (!item.imageUrl && item.officialWebsite) {
      try {
        const siteHost = new URL(item.officialWebsite).hostname;
        if (siteHost) {
          item.imageUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
            siteHost
          )}&sz=128`;
        }
      } catch {
        // Ignore invalid URL
      }
    }
  }

  for (const item of topResults) {
    if (item.score !== null) {
      item.scoreScale = "kg_api";
      continue;
    }
    let strength = 0;
    if (item.hasKnowledgePanel && item.kgmid) strength += 38;
    if (item.kgmid && primaryGwsKgmids.has(item.kgmid.toLowerCase())) strength += 16;
    if (
      item.description &&
      item.description !== "Google Knowledge Graph Entity" &&
      item.description !== "Google Knowledge Panel Entity" &&
      item.description !== "Knowledge Graph Entity"
    ) {
      strength += 12;
    }
    if (item.imageUrl) strength += 10;
    if (item.wikipediaUrl) strength += 12;
    if (item.wikidataId) strength += 6;
    if (item.officialWebsite) strength += 4;
    if (Object.keys(item.socialHandles || {}).length > 0) strength += 2;
    if (item.name.toLowerCase() === lowerQuery) strength += 2;

    item.score = Math.min(100, Math.max(12, strength));
    item.scoreScale = "strength_100";
  }

  if (proxyImages) {
    for (const item of topResults) {
      if (item.imageUrl) {
        item.imageUrl = toProxiedImageUrl(item.imageUrl);
      }
    }
  }

  const hasGoogleHit =
    officialKgResults.length > 0 || gwsResults.length > 0 || trendsResults.length > 0;

  return {
    query: rawQuery,
    filter,
    databaseUsed: hasGoogleHit ? "google_kg" : "wikidata",
    totalFound: topResults.length,
    hasVerifiedKgMatch: topResults.some((e) => e.hasKnowledgePanel),
    entities: topResults,
  };
}
