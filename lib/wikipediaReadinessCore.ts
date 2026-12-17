import {
  BROWSER_USER_AGENT,
  KnowledgePanelEntity,
  WIKI_USER_AGENT,
  fetchWithTimeout,
  runKnowledgePanelSearch,
  sanitizeHttpUrl,
  searchWikidataKnowledgeGraph,
} from "./knowledgePanelCore";

export type SubjectCategory = "founder" | "company" | "author";

export interface WikiArticleResult {
  title: string;
  url: string;
  snippet: string;
  exactMatch: boolean;
  isDisambiguation: boolean;
  thumbnailUrl?: string | null;
  extract?: string;
}

export interface NewsArticleResult {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  domain: string | null;
}

export interface ReadinessEvaluation {
  score: number;
  verdict:
    | "Page Already Live"
    | "Strong Candidate"
    | "Needs More Press"
    | "Build Foundation First";
  summary: string;
  strengths: string[];
  gaps: string[];
  nextSteps: string[];
  recommendedPlan: "$149" | "$499" | "$599" | "$699";
  aiPowered: boolean;
  analysisSource: "gemini" | "signals";
  aiNote?: string;
}

export interface WikipediaReadinessReport {
  query: string;
  category: SubjectCategory;
  checkedAt: string;
  googleSearchUrl: string;
  newsSearchUrl: string;
  wikipedia: {
    existsExact: boolean;
    exactPage: WikiArticleResult | null;
    relatedPages: WikiArticleResult[];
    totalHits: number;
  };
  knowledgePanel: {
    found: boolean;
    primaryEntity: KnowledgePanelEntity | null;
    databaseUsed: "google_kg" | "wikidata";
  };
  newsCoverage: {
    articles: NewsArticleResult[];
    uniqueSources: string[];
    totalFound: number;
  };
  readiness: ReadinessEvaluation;
}

export const READINESS_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "number" },
    verdict: {
      type: "string",
      enum: [
        "Page Already Live",
        "Strong Candidate",
        "Needs More Press",
        "Build Foundation First",
      ],
    },
    summary: { type: "string" },
    strengths: {
      type: "array",
      items: { type: "string" },
    },
    gaps: {
      type: "array",
      items: { type: "string" },
    },
    nextSteps: {
      type: "array",
      items: { type: "string" },
    },
    recommendedPlan: {
      type: "string",
      enum: ["$149", "$499", "$599", "$699"],
    },
  },
  required: [
    "score",
    "verdict",
    "summary",
    "strengths",
    "gaps",
    "nextSteps",
    "recommendedPlan",
  ],
} as const;

export function normalizeCategory(raw?: string | null): SubjectCategory {
  if (raw === "company" || raw === "author") return raw;
  return "founder";
}

function decodeXmlAndHtml(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokensMatchSubject(query: string, hay: string): boolean {
  const nq = normalizeText(query);
  const nh = normalizeText(hay);
  if (!nq || !nh) return false;
  if (nh.includes(nq)) return true;

  const stop = new Set(["the", "a", "an", "and", "of", "in", "for", "inc", "llc", "ltd"]);
  const tokens = nq.split(" ").filter((t) => t.length >= 2 && !stop.has(t));
  if (tokens.length === 0) return nh.includes(nq);
  const hits = tokens.filter((tok) => nh.includes(tok)).length;
  return hits >= Math.ceil(tokens.length * 0.75);
}

function stripEntityQualifiers(value: string): string {
  return value
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/,?\s*\b(inc\.?|incorporated|llc|ltd\.?|limited|corp\.?|corporation|plc|co\.?|company|group|holdings)\b\.?/gi, "")
    .trim();
}

function isExactSubjectMatch(query: string, candidateTitle: string): boolean {
  const nq = normalizeText(query);
  const nqClean = normalizeText(stripEntityQualifiers(query));
  const ncFull = normalizeText(candidateTitle);
  const ncClean = normalizeText(stripEntityQualifiers(candidateTitle));
  return Boolean(
    nq &&
      ncFull &&
      (nq === ncFull ||
        nq === ncClean ||
        (nqClean && (nqClean === ncClean || nqClean === ncFull)))
  );
}

function extractTagContent(xmlBlock: string, tag: string): string {
  const match = xmlBlock.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? decodeXmlAndHtml(match[1]) : "";
}

function formatRssDate(rawDate: string): string {
  if (!rawDate) return "Recent";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate.slice(0, 16);
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export async function searchWikipediaLive(
  query: string,
  options?: { browserCors?: boolean }
): Promise<{
  existsExact: boolean;
  exactPage: WikiArticleResult | null;
  relatedPages: WikiArticleResult[];
  totalHits: number;
}> {
  const cleanQuery = query.trim();
  const headers: Record<string, string> = { Accept: "application/json" };
  if (!options?.browserCors) {
    headers["User-Agent"] = WIKI_USER_AGENT;
  }

  try {
    const searchUrl = new URL("https://en.wikipedia.org/w/api.php");
    searchUrl.searchParams.set("action", "query");
    searchUrl.searchParams.set("list", "search");
    searchUrl.searchParams.set("srsearch", cleanQuery);
    searchUrl.searchParams.set("srlimit", "5");
    searchUrl.searchParams.set("format", "json");
    if (options?.browserCors) {
      searchUrl.searchParams.set("origin", "*");
    }

    const directSummaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      cleanQuery.replace(/\s+/g, "_")
    )}`;

    const [searchRes, directRes] = await Promise.all([
      fetchWithTimeout(searchUrl.toString(), { headers }, 5500),
      fetchWithTimeout(directSummaryUrl, { headers }, 4500).catch(() => null),
    ]);

    let directExactPage: WikiArticleResult | null = null;
    if (directRes && directRes.ok) {
      const data: any = await directRes.json().catch(() => null);
      if (data && typeof data.title === "string" && data.type !== "missing") {
        const isDisambig = data.type === "disambiguation";
        const url =
          sanitizeHttpUrl(data?.content_urls?.desktop?.page) ||
          `https://en.wikipedia.org/wiki/${encodeURIComponent(data.title.replace(/\s+/g, "_"))}`;
        directExactPage = {
          title: data.title,
          url,
          snippet:
            typeof data.description === "string" && data.description.trim()
              ? data.description.trim()
              : typeof data.extract === "string"
              ? data.extract.slice(0, 180)
              : "",
          extract: typeof data.extract === "string" ? data.extract.trim() : undefined,
          thumbnailUrl: sanitizeHttpUrl(data?.thumbnail?.source),
          exactMatch: true,
          isDisambiguation: isDisambig,
        };
      }
    }

    let relatedPages: WikiArticleResult[] = [];
    let totalHits = directExactPage ? 1 : 0;

    if (searchRes.ok) {
      const searchData: any = await searchRes.json().catch(() => null);
      totalHits = Number(searchData?.query?.searchinfo?.totalhits || 0);
      const list = Array.isArray(searchData?.query?.search) ? searchData.query.search : [];
      relatedPages = list.map((item: any): WikiArticleResult => {
        const title = String(item?.title || "").trim();
        const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, "_"))}`;
        const snippet = decodeXmlAndHtml(String(item?.snippet || ""));
        return {
          title,
          url,
          snippet,
          exactMatch: isExactSubjectMatch(cleanQuery, title),
          isDisambiguation: /\(disambiguation\)/i.test(title),
        };
      });
    }

    // If REST direct match was a disambiguation or missed, see if search list contains an exact match (e.g. "Sam Altman" or "Stripe, Inc.")
    if (!directExactPage || directExactPage.isDisambiguation) {
      const exactCandidate = relatedPages.find((p) => p.exactMatch && !p.isDisambiguation);
      if (exactCandidate) {
        try {
          const candRes = await fetchWithTimeout(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
              exactCandidate.title.replace(/\s+/g, "_")
            )}`,
            { headers },
            4000
          );
          if (candRes.ok) {
            const cData: any = await candRes.json().catch(() => null);
            if (cData && typeof cData.title === "string") {
              directExactPage = {
                title: cData.title,
                url:
                  sanitizeHttpUrl(cData?.content_urls?.desktop?.page) ||
                  exactCandidate.url,
                snippet: cData.description || exactCandidate.snippet,
                extract: typeof cData.extract === "string" ? cData.extract.trim() : undefined,
                thumbnailUrl: sanitizeHttpUrl(cData?.thumbnail?.source),
                exactMatch: true,
                isDisambiguation: cData.type === "disambiguation",
              };
            }
          }
        } catch {
          // Keep fallback candidate
        }
      }
    }

    const existsExact = Boolean(directExactPage && !directExactPage.isDisambiguation);
    const filteredRelated = relatedPages.filter(
      (p) => !directExactPage || normalizeText(p.title) !== normalizeText(directExactPage.title)
    );

    return {
      existsExact,
      exactPage: existsExact ? directExactPage : null,
      relatedPages: filteredRelated.slice(0, 4),
      totalHits,
    };
  } catch {
    return {
      existsExact: false,
      exactPage: null,
      relatedPages: [],
      totalHits: 0,
    };
  }
}

export async function searchGoogleNewsLive(query: string): Promise<{
  articles: NewsArticleResult[];
  uniqueSources: string[];
  totalFound: number;
}> {
  const cleanQuery = query.trim();
  const buildRssUrl = (q: string) => {
    const url = new URL("https://news.google.com/rss/search");
    url.searchParams.set("q", q);
    url.searchParams.set("hl", "en-US");
    url.searchParams.set("gl", "US");
    url.searchParams.set("ceid", "US:en");
    return url.toString();
  };

  const parseRssXml = (xml: string): NewsArticleResult[] => {
    const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/gi) || [];
    const parsed: NewsArticleResult[] = [];

    for (const itemXml of itemMatches) {
      if (parsed.length >= 8) break;
      const rawTitle = extractTagContent(itemXml, "title");
      const rawLink = extractTagContent(itemXml, "link");
      const pubDate = extractTagContent(itemXml, "pubDate");
      const sourceName = extractTagContent(itemXml, "source") || "News Publication";

      const sourceTagMatch = itemXml.match(/<source[^>]*url="([^"]+)"[^>]*>/i);
      const sourceDomainUrl = sanitizeHttpUrl(sourceTagMatch?.[1]);
      let domain: string | null = null;
      if (sourceDomainUrl) {
        try {
          domain = new URL(sourceDomainUrl).hostname.replace(/^www\./, "");
        } catch {
          domain = null;
        }
      }

      const safeUrl = sanitizeHttpUrl(rawLink);
      if (!rawTitle || !safeUrl) continue;

      // Strip trailing " - Source Name" appended by Google News RSS
      const suffixPattern = sourceName
        ? new RegExp(`\\s[-–—]\\s${sourceName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")
        : null;
      const cleanTitle = (suffixPattern ? rawTitle.replace(suffixPattern, "") : rawTitle).trim();

      if (!tokensMatchSubject(cleanQuery, cleanTitle)) continue;

      parsed.push({
        title: cleanTitle,
        url: safeUrl,
        source: sourceName,
        publishedAt: formatRssDate(pubDate),
        domain,
      });
    }

    return parsed;
  };

  try {
    const res = await fetchWithTimeout(
      buildRssUrl(`"${cleanQuery}"`),
      {
        headers: {
          "User-Agent": BROWSER_USER_AGENT,
          Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
        },
      },
      6000
    );

    if (!res.ok) {
      return { articles: [], uniqueSources: [], totalFound: 0 };
    }

    const xml = await res.text();
    const articles = parseRssXml(xml);
    const uniqueSources = Array.from(
      new Set(articles.map((a) => a.source).filter(Boolean))
    );

    return {
      articles: articles.slice(0, 5),
      uniqueSources,
      totalFound: articles.length,
    };
  } catch {
    return { articles: [], uniqueSources: [], totalFound: 0 };
  }
}

export async function searchGdeltNewsBrowserFallback(query: string): Promise<{
  articles: NewsArticleResult[];
  uniqueSources: string[];
  totalFound: number;
}> {
  try {
    const url = new URL("https://api.gdeltproject.org/api/v2/doc/doc");
    url.searchParams.set("query", `"${query.trim()}"`);
    url.searchParams.set("mode", "artlist");
    url.searchParams.set("format", "json");
    url.searchParams.set("maxrecords", "6");

    const res = await fetchWithTimeout(url.toString(), { headers: { Accept: "application/json" } }, 5000);
    if (!res.ok) return { articles: [], uniqueSources: [], totalFound: 0 };

    const data: any = await res.json().catch(() => null);
    const list = Array.isArray(data?.articles) ? data.articles : [];
    const articles: NewsArticleResult[] = [];

    for (const item of list) {
      const safeUrl = sanitizeHttpUrl(item?.url);
      const title = typeof item?.title === "string" ? item.title.trim() : "";
      const domain = typeof item?.domain === "string" ? item.domain.replace(/^www\./, "") : null;
      if (!safeUrl || !title || !tokensMatchSubject(query, title)) continue;

      const rawDate = typeof item?.seendate === "string" ? item.seendate : "";
      let formattedDate = "Recent";
      if (/^\d{8}T/.test(rawDate)) {
        const y = rawDate.slice(0, 4);
        const m = rawDate.slice(4, 6);
        const d = rawDate.slice(6, 8);
        formattedDate = formatRssDate(`${y}-${m}-${d}`);
      }

      articles.push({
        title,
        url: safeUrl,
        source: domain || "News Source",
        publishedAt: formattedDate,
        domain,
      });
    }

    const uniqueSources = Array.from(new Set(articles.map((a) => a.source).filter(Boolean)));
    return {
      articles: articles.slice(0, 5),
      uniqueSources,
      totalFound: articles.length,
    };
  } catch {
    return { articles: [], uniqueSources: [], totalFound: 0 };
  }
}

export function evaluateReadinessFromSignals(params: {
  query: string;
  category: SubjectCategory;
  wikiExistsExact: boolean;
  wikiRelatedCount: number;
  hasKnowledgePanel: boolean;
  hasWikidata: boolean;
  newsCount: number;
  uniqueSources: string[];
}): ReadinessEvaluation {
  const {
    query,
    category,
    wikiExistsExact,
    wikiRelatedCount,
    hasKnowledgePanel,
    hasWikidata,
    newsCount,
    uniqueSources,
  } = params;

  const sourceCount = uniqueSources.length;

  let score = 14;
  if (wikiExistsExact) score += 45;
  else if (wikiRelatedCount > 0) score += 10;

  if (hasKnowledgePanel) score += 22;
  else if (hasWikidata) score += 10;

  score += Math.min(28, sourceCount * 7 + Math.max(0, newsCount - sourceCount) * 2);
  score = Math.min(98, Math.max(12, score));

  const strengths: string[] = [];
  const gaps: string[] = [];
  const nextSteps: string[] = [];

  if (wikiExistsExact) {
    strengths.push(`Live English Wikipedia article already published for ${query}.`);
  } else if (wikiRelatedCount > 0) {
    strengths.push(
      `Found ${wikiRelatedCount} related Wikipedia mentions that provide useful topic context.`
    );
  }

  if (sourceCount > 0) {
    const sampleNames = uniqueSources.slice(0, 3).join(", ");
    strengths.push(
      `Found ${newsCount} recent Google News articles across ${sourceCount} outlets (${sampleNames}).`
    );
  }

  if (hasKnowledgePanel) {
    strengths.push("Google Knowledge Panel is already active and indexed for this search.");
  } else if (hasWikidata) {
    strengths.push("Structured Wikidata record already exists as an entity anchor.");
  }

  if (strengths.length === 0) {
    strengths.push(`Brand name "${query}" has clear naming room without a conflicting Wikipedia page.`);
  }

  // Build specific gaps and verdict
  if (wikiExistsExact) {
    if (!hasKnowledgePanel) {
      gaps.push("Wikipedia article is live, but no linked Google Knowledge Panel was detected yet.");
      nextSteps.push("Connect your Wikipedia page, Wikidata record, and official site profiles.");
    } else {
      gaps.push("Active Wikipedia pages require ongoing protection against unverified edits or deletion tags.");
      nextSteps.push("Set up continuous monitoring and periodic citation updates as new press drops.");
    }

    if (sourceCount < 3) {
      gaps.push("Refreshing external press citations protects your article against notability reviews.");
    }

    return {
      score,
      verdict: "Page Already Live",
      summary: `"${query}" already has an active Wikipedia entry. Focus on locking in ongoing edit protection, updating recent milestones, and syncing it with a Google Knowledge Panel.`,
      strengths,
      gaps,
      nextSteps:
        nextSteps.length > 0
          ? nextSteps
          : ["Keep references up to date and monitor the talk page for third-party edits."],
      recommendedPlan: hasKnowledgePanel ? "$149" : "$699",
      aiPowered: false,
      analysisSource: "signals",
    };
  }

  if (sourceCount >= 3 || (sourceCount >= 2 && hasKnowledgePanel)) {
    gaps.push("Articles need to be formatted under strict neutral Wikipedia guidelines with inline citations.");
    if (!hasKnowledgePanel) {
      gaps.push("Google Knowledge Panel can be claimed and connected alongside the Wikipedia launch.");
    }
    nextSteps.push(
      "Audit your top 4–6 independent press features for primary-subject depth (beyond brief quotes).",
      "Draft an encyclopedic neutral biography with structured infobox and verified external links.",
      hasKnowledgePanel
        ? "Select Creation & Lifetime Maintenance ($599) for long-term page stability."
        : "Pair creation with Search Optimization & Knowledge Panel linking ($699) for maximum visibility."
    );

    return {
      score: Math.max(score, 70),
      verdict: "Strong Candidate",
      summary: `"${query}" shows strong notability signals with ${sourceCount} independent media outlets indexed on Google News and no conflicting Wikipedia page. Ready for a full draft and citation check.`,
      strengths,
      gaps,
      nextSteps,
      recommendedPlan: hasKnowledgePanel ? "$599" : "$699",
      aiPowered: false,
      analysisSource: "signals",
    };
  }

  if (sourceCount >= 1 || hasKnowledgePanel || hasWikidata) {
    const needed = Math.max(2, 4 - sourceCount);
    gaps.push(
      `Only ${sourceCount} independent news ${sourceCount === 1 ? "source" : "sources"} found in recent Google News index; Wikipedia usually needs 4–5 reliable features.`
    );
    if (!hasKnowledgePanel) {
      gaps.push("No Google Knowledge Panel found yet to reinforce entity authority.");
    }
    nextSteps.push(
      `Secure ${needed}+ additional feature articles in credible third-party publications before submitting to Wikipedia.`,
      `Keep all official bios consistent across your website, LinkedIn, and press coverage for "${query}".`,
      "Send us your existing links on WhatsApp for a free notability check and press roadmap."
    );

    return {
      score: Math.min(68, Math.max(score, 40)),
      verdict: "Needs More Press",
      summary: `"${query}" appears in search results, but current indexed news coverage is still thin for reliable Wikipedia approval. Adding a few targeted press features will bring it across the threshold.`,
      strengths,
      gaps,
      nextSteps,
      recommendedPlan: "$599",
      aiPowered: false,
      analysisSource: "signals",
    };
  }

  const targetType =
    category === "company"
      ? "company milestones and market impact"
      : category === "author"
      ? "published works, book reviews, and interviews"
      : "leadership background, company wins, and industry interviews";

  gaps.push(
    `No dedicated Wikipedia article or recent Google News coverage detected for "${query}".`,
    "No active Google Knowledge Panel record found in live Google or Wikidata checks."
  );
  nextSteps.push(
    `Publish 4–5 independent media features covering ${targetType}.`,
    "Create an authoritative official website and structured Wikidata entity profile.",
    "Message us on WhatsApp to bundle press placements with Wikipedia Creation."
  );

  return {
    score,
    verdict: "Build Foundation First",
    summary: `We did not find enough indexed press coverage or a Wikipedia page for "${query}" yet. You will need independent third-party articles written about your work before submitting a draft so it sticks permanently.`,
    strengths,
    gaps,
    nextSteps,
    recommendedPlan: "$599",
    aiPowered: false,
    analysisSource: "signals",
  };
}

export function buildGeminiReadinessPrompt(report: {
  query: string;
  category: SubjectCategory;
  wikipedia: WikipediaReadinessReport["wikipedia"];
  knowledgePanel: WikipediaReadinessReport["knowledgePanel"];
  newsCoverage: WikipediaReadinessReport["newsCoverage"];
}): string {
  const categoryLabel =
    report.category === "company"
      ? "Company / Brand"
      : report.category === "author"
      ? "Author / Public Figure"
      : "Founder / Executive";

  const kpSummary = report.knowledgePanel.found && report.knowledgePanel.primaryEntity
    ? `Found (${report.knowledgePanel.primaryEntity.name} — ${report.knowledgePanel.primaryEntity.description}, KGMID: ${report.knowledgePanel.primaryEntity.kgmid || "None"})`
    : "Not found yet";

  const wikiSummary = report.wikipedia.existsExact && report.wikipedia.exactPage
    ? `Exact page already exists: "${report.wikipedia.exactPage.title}" (${report.wikipedia.exactPage.url})`
    : `No exact English Wikipedia page exists. Related search matches: ${report.wikipedia.relatedPages.map((p) => p.title).join(", ") || "None"}`;

  const newsLines =
    report.newsCoverage.articles.length > 0
      ? report.newsCoverage.articles
          .map((a, idx) => `${idx + 1}. "${a.title}" — ${a.source} (${a.publishedAt})`)
          .join("\n")
      : "None found in live Google News search.";

  return `You are a Wikipedia & Search Authority Specialist at Notorious Digital Media evaluating live search evidence for a potential Wikipedia page.

Subject Name: "${report.query}"
Subject Category: ${categoryLabel}

Live Signals Retrieved Just Now:
1. Wikipedia Check: ${wikiSummary}
2. Google Knowledge Panel Check: ${kpSummary}
3. Live Google News Citations Found (${report.newsCoverage.totalFound} articles across ${report.newsCoverage.uniqueSources.length} unique outlets):
${newsLines}

Evaluate this subject strictly and honestly based ONLY on the real evidence above. Never invent press articles or claims that were not observed above.
Write clear, plain, friendly English with zero hype or jargon.

Scoring & Verdict Guide:
- "Page Already Live" (score 82–98): When an exact English Wikipedia page already exists. Recommend "$149" (Lifetime Maintenance) if Knowledge Panel exists, or "$699" if Knowledge Panel is missing.
- "Strong Candidate" (score 68–88): When no exact page exists yet AND 3+ distinct credible news sources or strong KG authority are visible. Recommend "$599" or "$699".
- "Needs More Press" (score 38–66): When 1–2 news sources or partial Wikidata signals exist, but more independent coverage is needed to satisfy Wikipedia notability. Recommend "$599".
- "Build Foundation First" (score 12–36): When zero or near-zero news articles and no Knowledge Panel exist. Recommend "$599" (starting with press prep).

Return pure JSON matching the schema with:
- score (number 10-98)
- verdict (one of the 4 allowed enum strings)
- summary (2 concise sentences referencing the exact evidence checked)
- strengths (2-3 short factual bullet points)
- gaps (2-3 short factual bullet points on what is missing for Wikipedia GNG / Google KG)
- nextSteps (3 concrete action steps)
- recommendedPlan ("$149", "$499", "$599", or "$699")`;
}

export async function runWikipediaReadinessCheck(params: {
  query: string;
  category?: SubjectCategory;
  googleKgApiKey?: string;
  browserCors?: boolean;
}): Promise<WikipediaReadinessReport> {
  const query = params.query.trim();
  const category = normalizeCategory(params.category);
  const kgFilter =
    category === "company" ? "organization" : category === "founder" ? "person" : "all";

  const [wikiData, kpData, newsData] = await Promise.all([
    searchWikipediaLive(query, { browserCors: params.browserCors }),
    params.browserCors
      ? searchWikidataKnowledgeGraph(query, 4, { browserCors: true }).then((entities) => ({
          query,
          filter: kgFilter,
          databaseUsed: "wikidata" as const,
          totalFound: entities.length,
          hasVerifiedKgMatch: entities.some((e) => e.hasKnowledgePanel),
          entities,
        }))
      : runKnowledgePanelSearch({
          query,
          filter: kgFilter,
          limit: 4,
          googleKgApiKey: params.googleKgApiKey,
          proxyImages: true,
        }),
    params.browserCors
      ? searchGdeltNewsBrowserFallback(query)
      : searchGoogleNewsLive(query),
  ]);

  const primaryEntity =
    kpData.entities.find((e) => e.hasKnowledgePanel) || kpData.entities[0] || null;
  const hasKnowledgePanel = Boolean(primaryEntity?.hasKnowledgePanel);
  const hasWikidata = Boolean(primaryEntity?.wikidataId);

  if (
    !wikiData.existsExact &&
    primaryEntity?.wikipediaUrl &&
    isExactSubjectMatch(query, primaryEntity.name)
  ) {
    const slug = primaryEntity.wikipediaUrl.split("/wiki/")[1] || "";
    const resolvedTitle = slug
      ? decodeURIComponent(slug).replace(/_/g, " ")
      : primaryEntity.name;
    wikiData.existsExact = true;
    wikiData.exactPage = {
      title: resolvedTitle,
      url: primaryEntity.wikipediaUrl,
      snippet: primaryEntity.description,
      extract: primaryEntity.detailedDescription,
      thumbnailUrl: primaryEntity.imageUrl,
      exactMatch: true,
      isDisambiguation: false,
    };
  }

  const readiness = evaluateReadinessFromSignals({
    query,
    category,
    wikiExistsExact: wikiData.existsExact,
    wikiRelatedCount: wikiData.relatedPages.length,
    hasKnowledgePanel,
    hasWikidata,
    newsCount: newsData.totalFound,
    uniqueSources: newsData.uniqueSources,
  });

  return {
    query,
    category,
    checkedAt: new Date().toISOString(),
    googleSearchUrl: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
    newsSearchUrl: `https://news.google.com/search?q=${encodeURIComponent(`"${query}"`)}`,
    wikipedia: wikiData,
    knowledgePanel: {
      found: hasKnowledgePanel,
      primaryEntity,
      databaseUsed: kpData.databaseUsed,
    },
    newsCoverage: newsData,
    readiness,
  };
}

const ALLOWED_VERDICTS = new Set<ReadinessEvaluation["verdict"]>([
  "Page Already Live",
  "Strong Candidate",
  "Needs More Press",
  "Build Foundation First",
]);

const ALLOWED_PLANS = new Set<ReadinessEvaluation["recommendedPlan"]>([
  "$149",
  "$499",
  "$599",
  "$699",
]);

export function mergeGeminiReadinessResult(
  fallback: ReadinessEvaluation,
  rawJsonText?: string | null
): ReadinessEvaluation {
  if (!rawJsonText || typeof rawJsonText !== "string") {
    return fallback;
  }

  try {
    const cleaned = rawJsonText
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== "object") return fallback;

    const rawScore = Number(parsed.score);
    const score = Number.isFinite(rawScore)
      ? Math.min(98, Math.max(10, Math.round(rawScore)))
      : fallback.score;

    const verdict = ALLOWED_VERDICTS.has(parsed.verdict)
      ? (parsed.verdict as ReadinessEvaluation["verdict"])
      : fallback.verdict;

    const recommendedPlan = ALLOWED_PLANS.has(parsed.recommendedPlan)
      ? (parsed.recommendedPlan as ReadinessEvaluation["recommendedPlan"])
      : fallback.recommendedPlan;

    const toStringArray = (val: unknown, fb: string[]) =>
      Array.isArray(val)
        ? val
            .map((v) => (typeof v === "string" ? v.trim() : ""))
            .filter(Boolean)
            .slice(0, 4)
        : fb;

    const strengths = toStringArray(parsed.strengths, fallback.strengths);
    const gaps = toStringArray(parsed.gaps, fallback.gaps);
    const nextSteps = toStringArray(parsed.nextSteps, fallback.nextSteps);
    const summary =
      typeof parsed.summary === "string" && parsed.summary.trim().length > 12
        ? parsed.summary.trim()
        : fallback.summary;

    return {
      score,
      verdict,
      summary,
      strengths: strengths.length > 0 ? strengths : fallback.strengths,
      gaps: gaps.length > 0 ? gaps : fallback.gaps,
      nextSteps: nextSteps.length > 0 ? nextSteps : fallback.nextSteps,
      recommendedPlan,
      aiPowered: true,
      analysisSource: "gemini",
    };
  } catch {
    return fallback;
  }
}

