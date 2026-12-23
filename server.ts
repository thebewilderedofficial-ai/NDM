import express from "express";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import {
  READINESS_RESPONSE_SCHEMA,
  buildGeminiReadinessPrompt,
  mergeGeminiReadinessResult,
  normalizeCategory,
  runWikipediaReadinessCheck,
} from "./lib/wikipediaReadinessCore";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log("Server initialized GoogleGenAI client successfully.");
  } catch (error) {
    console.error("Failed to initialize GoogleGenAI:", error);
  }
} else {
  console.warn("GEMINI_API_KEY is not defined. Falling back to local template compiler.");
}

// Global WhatsApp redirect number and Agency Email
const DEFAULT_WHATSAPP_NUMBER = "+919103908189";
const DEFAULT_AGENCY_EMAIL = "notoriousdigitalmedia@gmail.com";

// API: Server configuration settings
app.get("/api/settings", (req, res) => {
  res.json({
    whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
    agencyEmail: DEFAULT_AGENCY_EMAIL,
    hasGemini: !!ai,
  });
});

// Heuristics fallback function when Gemini is missing
function generateHeuristicsBrief(serviceId: string, details: any) {
  let assessment = "";
  let recommendations: string[] = [];
  let whatsappBrief = "";

  switch (serviceId) {
    case "wikipedia": {
      const name = details.brandName || "Brand / Individual";
      const industry = details.industry || "Technology & Consulting";
      const sourcesCount = parseInt(details.sourcesCount || "0");
      const hasTrademark = details.hasTrademark === "true" || details.hasTrademark === true;

      assessment = `Wikipedia creation feasibility for "${name}" is evaluated as MODERATE to HIGH based on external sources.`;
      recommendations = [
        `Ensure you have at least 3-4 distinct press features (Forbes, TechCrunch, Bloomberg, etc.) that have significant coverage about you.`,
        `The draft must adhere strictly to Wiki Neutral Point of View (NPOV) formatting without promotional hyperbole.`,
        `Consolidate all permanent references before submission.`
      ];

      whatsappBrief = `*WIKIPEDIA SITE INQUIRY* 🌐\n\n` +
        `• *Entity Name:* ${name}\n` +
        `• *Industry / Niche:* ${industry}\n` +
        `• *Press References:* ${sourcesCount} notable publications\n` +
        `• *Trademark Status:* ${hasTrademark ? "Registered Trademark Available" : "No Registered Trademark"}\n` +
        `• *Project Scope:* Authoritative biography & notable achievements page.\n\n` +
        `Please provide a quotation and starting timeline to initiate this campaign.`;
      break;
    }
    case "instagram-unban": {
      const username = details.username || "@client_handle";
      const followers = details.followers || "5,000+";
      const banReason = details.banReason || "Terms Violation / Impersonation / Unknown";
      const dateBanned = details.dateBanned || "Recent";

      assessment = `Unban appeal success for "${username}" looks promising via priority operational portals. Status: ACTIONABLE.`;
      recommendations = [
        `Locate dynamic email or utility bills matching the registered company/name of the account.`,
        `Prepare any government-issued photo ID that corresponds with face-match verification data if triggered.`,
        `Do not submit continuous client appeals through standard self-help forms right now, as this limits operational success.`
      ];

      whatsappBrief = `*ACCOUNT RECOVERY ADVOCACY* 🛡️\n\n` +
        `• *Account Username:* ${username}\n` +
        `• *Audience Reach:* ${followers} followers\n` +
        `• *Reported Accusation:* ${banReason}\n` +
        `• *Ban Incidence:* Banned around ${dateBanned}\n` +
        `• *Operation Request:* Accelerated administrative recovery and unban.\n\n` +
        `Let us initiate the priority portal verification instantly.`;
      break;
    }
    case "username-claim": {
      const requested = details.desiredUsername || "elite_handle";
      const platform = details.platform || "Instagram";
      const status = details.trademarkStatus || "None";
      const outline = details.aboutClaim || "Target account has been completely inactive for over 2 years.";

      assessment = `We can help check the feasibility to recover "${requested}" on ${platform}. Inactive or dead accounts can usually be transferred with direct partner support.`;
      recommendations = [
        `Show us any existing business profiles or website URLs that use this name.`,
        `If you have a registered trademark or corporate filing for the name, please have it ready.`,
        `Make sure the target username matches your brand name closely to ensure a smooth transfer.`
      ];

      whatsappBrief = `*PREMIUM USERNAME CLAIM* 💎\n\n` +
        `• *Requested Username:* @${requested.replace("@", "")}\n` +
        `• *Platform:* ${platform}\n` +
        `• *Trademark Status:* ${status === "yes" ? "Registered Trademark" : "No Registered Trademark"}\n` +
        `• *Account State:* ${outline}\n\n` +
        `We are ready to secure this username. Let us proceed with getting this brand handle transferred.`;
      break;
    }
    case "meta-verify": {
      const handle = details.handle || "@brand_handle";
      const category = details.category || "Public Figure / Media / Business";
      const pressCount = parseInt(details.pressCount || "0");

      assessment = `Meta Verification Advisory for "${handle}" suggests high readiness for Instant Verified badge integration.`;
      recommendations = [
        `Ensure your primary brand profile photo represents a clear, recognizable logo or portrait.`,
        `Align bios across Meta ecosystem to reflect matching descriptions and titles.`,
        `Prepare a dedicated company profile landing page to optimize external back-reference links.`
      ];

      whatsappBrief = `*META VERIFICATION CAMPAIGN* ⚡\n\n` +
        `• *Core Handle:* ${handle}\n` +
        `• *Professional Niche:* ${category}\n` +
        `• *Top-Tier Features:* ${pressCount} media placement links available\n\n` +
        `Initiating premium advisory for instant verification & blue check authority.`;
      break;
    }
    case "news-pr": {
      const theme = details.storyTheme || "Tech Innovations / Luxury Brand PR";
      const pubs = details.targetedPubs || "Forbes, Bloomberg, Business Insider";
      const timeline = details.timeline || "Within 30 Days";

      assessment = `Excellent media angle. PR placements on "${pubs}" will build maximum brand authority.`;
      recommendations = [
        `Draft 3 key narrative hooks which highlight genuine commercial or tech breakthroughs.`,
        `Prepare high-resolution corporate executive portraits to head the editorial features.`,
        `Align internal press rooms with corresponding media back-links.`
      ];

      whatsappBrief = `*NEWS PR & MEDIA PLACEMENT BRIEF* 📰\n\n` +
        `• *Press Theme / Subject:* ${theme}\n` +
        `• *Targeted Outlets:* ${pubs}\n` +
        `• *Preferred Release Window:* ${timeline}\n\n` +
        `Please compile the media outreach package and set up custom publisher bids.`;
      break;
    }
    default: {
      assessment = "Digital marketing and public relations inquiry ready for specialist review.";
      recommendations = [
        "Consist of clear commercial strategy files.",
        "Include target goals for direct consulting session."
      ];
      whatsappBrief = `*DIGITAL PR SERVICE ENQUIRY*\n\nService Details:\n${JSON.stringify(details, null, 2)}`;
    }
  }

  return { assessment, recommendations, whatsappBrief };
}

// API: Premium Brief Assessment Powered by Gemini
app.post("/api/generate-brief", async (req, res) => {
  const { serviceId, details } = req.body;

  if (!serviceId) {
    return res.status(400).json({ error: "Service ID is required" });
  }

  // If Gemini is not available, return high-fidelity heuristics compiler output
  if (!ai) {
    console.log("GEMINI_API_KEY is missing. Providing premium heuristics fallback output.");
    const fallback = generateHeuristicsBrief(serviceId, details);
    return res.json({
      ...fallback,
      isAiGenerated: false,
      message: "Generated via local PR matching heuristics."
    });
  }

  try {
    const prompt = `You are the Lead Digital Operations Director at Notorious Digital Media.
An interested client wants to use our service: "${serviceId}".
Here are the specifications they provided:
${JSON.stringify(details, null, 2)}

Provide a simple, clear, and easy to understand assessment, 3 direct recommendations, and a clean WhatsApp message brief.
IMPORTANT: You MUST write everything in plain, friendly, and non-complex language. Avoid complex tech terminology, overly fancy words (like "notoriety metrics", "Sovereign/Escalation", "namespaces"), or business jargon. Instead of "trademark claims" or "namespace claims", refer to them as "Username Claims".

Return the response as a valid, pure JSON object with this exact schema:
{
  "assessment": "Detailed 2-3 sentence clear and helpful analysis. Tell them if their project is feasible and what we can do next in simple terms.",
  "recommendations": [
    "Simple recommendation 1 on what they should prepare",
    "Simple recommendation 2 to help prepare details",
    "Simple recommendation 3 on standard timelines"
  ],
  "whatsappBrief": "A beautifully formatted WhatsApp message. Start with a direct title using emojis. Display all input details in bullet points using bold tags (e.g. *Desired Username:* details). Keep sentences short and clear, and finish with a friendly call-to-action to proceed."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a digital media manager at Notorious Digital Media. You write clean, simple, and direct replies using easy-to-understand terms. You avoid complex technical words or intense business jargon at all times, responding with pure JSON only.",
      }
    });

    const jsonText = response.text ? response.text.trim() : "";
    if (!jsonText) {
      throw new Error("Empty response from Gemini");
    }

    const result = JSON.parse(jsonText);
    res.json({
      assessment: result.assessment,
      recommendations: result.recommendations,
      whatsappBrief: result.whatsappBrief,
      isAiGenerated: true
    });
  } catch (error) {
    console.error("Gemini API call failed, compiled fallback heuristics:", error);
    const fallback = generateHeuristicsBrief(serviceId, details);
    res.json({
      ...fallback,
      isAiGenerated: false,
      error: "AI Builder temporarily unavailable. Serving matching heuristics."
    });
  }
});

// Live Google Search + Wikipedia Readiness Checker (/api/wikipedia/readiness)
// Runs live Wikipedia, Google News RSS, and Google Knowledge Graph checks with zero API keys,
// and optionally enriches the readiness score with Gemini (gemini-4-hydrogen) when GEMINI_API_KEY is present.
async function executeExpressReadinessCheck(
  rawQuery: string,
  rawCategory: string | null,
  res: express.Response
) {
  const query = rawQuery.trim();
  if (query.length < 2) {
    return res.status(400).json({ error: "Please enter at least 2 characters to check." });
  }
  if (query.length > 100) {
    return res.status(400).json({ error: "Search query must be under 100 characters." });
  }

  const category = normalizeCategory(rawCategory);

  try {
    const report = await runWikipediaReadinessCheck({
      query,
      category,
      googleKgApiKey: process.env.GOOGLE_KG_API_KEY?.trim() || "",
    });

    if (ai) {
      try {
        const prompt = buildGeminiReadinessPrompt({
          query: report.query,
          category: report.category,
          wikipedia: report.wikipedia,
          knowledgePanel: report.knowledgePanel,
          newsCoverage: report.newsCoverage,
        });

        const interaction = await ai.interactions.create(
          {
            model: "gemini-4-hydrogen",
            input: prompt,
            store: false,
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: READINESS_RESPONSE_SCHEMA,
            },
          },
          {
            timeout: 6500,
            maxRetries: 0,
          }
        );

        report.readiness = mergeGeminiReadinessResult(
          report.readiness,
          interaction.output_text
        );
      } catch {
        // Fall back seamlessly to deterministic live signal readiness evaluation
      }
    }

    if (!res.headersSent) {
      return res.json(report);
    }
  } catch (err) {
    console.error("Wikipedia readiness check error:", err);
    return res.status(502).json({
      error: "Could not complete the live search check right now. Please try again in a moment.",
    });
  }
}

app.get("/api/wikipedia/readiness", async (req, res) => {
  const rawQuery = typeof req.query.q === "string" ? req.query.q : "";
  const rawCategory = typeof req.query.category === "string" ? req.query.category : null;
  return executeExpressReadinessCheck(rawQuery, rawCategory, res);
});

app.post("/api/wikipedia/readiness", async (req, res) => {
  const rawQuery = typeof req.body?.query === "string" ? req.body.query : "";
  const rawCategory = typeof req.body?.category === "string" ? req.body.category : null;
  return executeExpressReadinessCheck(rawQuery, rawCategory, res);
});

// -----------------------------------------------------------------------------
// Live Knowledge Panel & Entity Database Lookup (/api/knowledge-panel/search)
// Queries Google Knowledge Graph Search API (when GOOGLE_KG_API_KEY is set)
// and live Wikidata + Wikipedia entity records (which store Google KG IDs P2671
// and Freebase Machine IDs P646).
// -----------------------------------------------------------------------------

interface KnowledgePanelEntity {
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

const ALLOWED_ENTITY_FILTERS = new Set([
  "all",
  "person",
  "organization",
  "creative",
]);

const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const ALLOWED_IMAGE_HOSTS = new Set([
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

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

function sanitizeHttpUrl(raw?: string | null): string | null {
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

function isAllowedImageUrl(raw: string): URL | null {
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

function toProxiedImageUrl(raw?: string | null): string | null {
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

function extractKgmidFromGsssp(gsSsp: string): string | null {
  try {
    const buf = zlib.inflateSync(Buffer.from(gsSsp, "base64url"));
    // Protobuf wire format stores KGMID as a length-prefixed UTF-8 string
    for (let i = 0; i < buf.length - 4; i++) {
      const len = buf[i];
      if (len >= 5 && len <= 40 && i + 1 + len <= buf.length) {
        const slice = buf.subarray(i + 1, i + 1 + len).toString("utf8");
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
    "the", "a", "an", "of", "and", "in", "on", "for", "to", "inc", "llc", "ltd", "co", "by",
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

function mapWikidataInstanceTypes(claims: any): string[] {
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

function extractFirstClaimString(claims: any, prop: string): string | null {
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

function matchesEntityFilter(types: string[], description: string, filter: string): boolean {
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

// 1. Live Google Knowledge Graph Panel Suggest (Zero API Key — returns exact KGMID, name, subtitle, thumbnail)
async function searchGoogleLiveGws(query: string): Promise<KnowledgePanelEntity[]> {
  try {
    const url = new URL("https://www.google.com/complete/search");
    url.searchParams.set("client", "gws-wiz");
    url.searchParams.set("hl", "en");
    url.searchParams.set("gl", "us");
    url.searchParams.set("q", query);

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        Accept: "*/*",
      },
      signal: AbortSignal.timeout(6500),
    });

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

      const kgmid = extractKgmidFromGsssp(gsSsp);
      if (!kgmid) continue;

      const rawName = typeof meta.zh === "string" && meta.zh.trim() ? meta.zh : String(item[0] || query);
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

// 2. Live Google Trends Knowledge Graph Entity Index (Zero API Key — covers emerging & niche Knowledge Panels too)
async function searchGoogleTrendsKg(query: string): Promise<KnowledgePanelEntity[]> {
  try {
    const url = new URL(
      `https://trends.google.com/trends/api/autocomplete/${encodeURIComponent(query)}`
    );
    url.searchParams.set("hl", "en-US");

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        Accept: "application/json, text/plain, */*",
      },
      signal: AbortSignal.timeout(6500),
    });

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

// 3. Official Google Knowledge Graph Search API (optional when GOOGLE_KG_API_KEY is configured)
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

  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(7000),
  });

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

// 4. Wikidata + Wikipedia Entity Database (enriches Google entities with Wikipedia links, bios, official websites, socials)
async function searchWikidataKnowledgeGraph(
  query: string,
  limit: number
): Promise<KnowledgePanelEntity[]> {
  try {
    const userAgent = "NotoriousDigitalMedia/1.0 (https://notoriousdigitalmedia.com)";

    const searchUrl = new URL("https://www.wikidata.org/w/api.php");
    searchUrl.searchParams.set("action", "wbsearchentities");
    searchUrl.searchParams.set("search", query);
    searchUrl.searchParams.set("language", "en");
    searchUrl.searchParams.set("uselang", "en");
    searchUrl.searchParams.set("type", "item");
    searchUrl.searchParams.set("limit", String(Math.min(limit + 2, 10)));
    searchUrl.searchParams.set("format", "json");

    const searchRes = await fetch(searchUrl.toString(), {
      headers: { Accept: "application/json", "User-Agent": userAgent },
      signal: AbortSignal.timeout(6500),
    });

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

    const entitiesRes = await fetch(entitiesUrl.toString(), {
      headers: { Accept: "application/json", "User-Agent": userAgent },
      signal: AbortSignal.timeout(6500),
    });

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
        extractFirstClaimString(claims, "P18") ||
        extractFirstClaimString(claims, "P154");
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

app.get("/api/knowledge-panel/search", async (req, res) => {
  const rawQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const rawFilter =
    typeof req.query.type === "string" ? req.query.type.trim().toLowerCase() : "all";
  const rawLimit = typeof req.query.limit === "string" ? parseInt(req.query.limit, 10) : 8;

  if (!rawQuery || rawQuery.length < 2) {
    return res.status(400).json({
      error: "Please enter at least 2 characters to search.",
    });
  }

  if (rawQuery.length > 120) {
    return res.status(400).json({
      error: "Search query is too long. Please use under 120 characters.",
    });
  }

  const filter = ALLOWED_ENTITY_FILTERS.has(rawFilter) ? rawFilter : "all";
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 12) : 8;
  const googleKgApiKey = process.env.GOOGLE_KG_API_KEY?.trim() || "";

  try {
    // Query live Google Knowledge Graph endpoints + Wikidata in parallel (no API key needed)
    const [gwsResults, trendsResults, wikidataResults, officialKgResults] =
      await Promise.all([
        searchGoogleLiveGws(rawQuery),
        searchGoogleTrendsKg(rawQuery),
        searchWikidataKnowledgeGraph(rawQuery, limit),
        googleKgApiKey
          ? searchGoogleKnowledgeGraphApi(rawQuery, filter, limit, googleKgApiKey).catch(
              () => []
            )
          : Promise.resolve([]),
      ]);

    // Merge and deduplicate by KGMID (or normalized name when merging Wikidata metadata)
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
        // Try matching by exact normalized name to enrich an existing KG entity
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

    // Priority order: official KG API -> Google live GWS panel -> Google Trends KG -> Wikidata
    for (const item of officialKgResults) addEntity(item);
    for (const item of gwsResults) addEntity(item);
    for (const item of trendsResults) addEntity(item);
    for (const item of wikidataResults) addEntity(item);

    let combined = [...byKgmid.values(), ...nonKgEntities];

    // Apply entity type filter
    combined = combined.filter((item) =>
      matchesEntityFilter(item.types, item.description, filter)
    );

    // Rank primary Knowledge Panels first (exact match + rich subtitle + image + Wikipedia)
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

    // Track KGMIDs confirmed in Google's live primary Search panel suggest (gws-wiz)
    const primaryGwsKgmids = new Set(
      gwsResults.map((item) => item.kgmid?.toLowerCase()).filter(Boolean) as string[]
    );

    // Enrich top results with Wikipedia bio extracts & thumbnails
    const wikiUa = "NotoriousDigitalMedia/1.0 (https://notoriousdigitalmedia.com)";
    await Promise.all(
      topResults.map(async (item) => {
        if (!item.wikipediaUrl || (item.detailedDescription && item.imageUrl)) return;
        try {
          const titleSegment = item.wikipediaUrl.split("/wiki/")[1];
          if (!titleSegment) return;
          const summaryRes = await fetch(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${titleSegment}`,
            {
              headers: { Accept: "application/json", "User-Agent": wikiUa },
              signal: AbortSignal.timeout(3500),
            }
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

    // Secondary live Google thumbnail lookup for entities still missing an image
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
            const isSameAsMainQuery =
              normalizeTitle(baseTitle) === normalizeTitle(lowerQuery);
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
                    (h) =>
                      Boolean(h.imageUrl) &&
                      normalizeTitle(h.name) === targetNorm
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

    // Fallback to official site icon for brands/organizations with an official website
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

    // Calculate transparent signal-based Entity Score (0–100) for entities without a raw Google KG API score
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

    // Route allowlisted entity images through same-origin proxy so browser/iframe/Wikimedia blocks never hide them
    for (const item of topResults) {
      if (item.imageUrl) {
        item.imageUrl = toProxiedImageUrl(item.imageUrl);
      }
    }

    const hasGoogleHit =
      officialKgResults.length > 0 || gwsResults.length > 0 || trendsResults.length > 0;

    return res.json({
      query: rawQuery,
      filter,
      databaseUsed: hasGoogleHit ? "google_kg" : "wikidata",
      totalFound: topResults.length,
      hasVerifiedKgMatch: topResults.some((e) => e.hasKnowledgePanel),
      entities: topResults,
    });
  } catch (err) {
    console.error("Knowledge panel lookup error:", err);
    return res.status(502).json({
      error: "Could not reach the Knowledge Graph database right now. Please try again in a moment.",
    });
  }
});

// Same-origin image proxy for strictly allowlisted Knowledge Graph & Wikimedia image hosts
app.get("/api/knowledge-panel/image", async (req, res) => {
  const rawUrl = typeof req.query.url === "string" ? req.query.url.trim() : "";
  const initialUrl = isAllowedImageUrl(rawUrl);
  if (!initialUrl) {
    return res.status(400).end();
  }

  try {
    let currentUrl: URL = initialUrl;
    let upstream: Response | null = null;

    for (let hop = 0; hop < 4; hop++) {
      const isWikimedia = currentUrl.hostname.endsWith("wikimedia.org");
      upstream = await fetch(currentUrl.toString(), {
        headers: {
          "User-Agent": isWikimedia
            ? "NotoriousDigitalMedia/1.0 (https://notoriousdigitalmedia.com)"
            : BROWSER_USER_AGENT,
          Accept: "image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8",
        },
        redirect: "manual",
        signal: AbortSignal.timeout(5500),
      });

      if (
        upstream.status >= 300 &&
        upstream.status < 400 &&
        upstream.headers.get("location")
      ) {
        const nextUrl = new URL(
          upstream.headers.get("location")!,
          currentUrl
        ).toString();
        const validatedNext = isAllowedImageUrl(nextUrl);
        if (!validatedNext) {
          return res.status(403).end();
        }
        currentUrl = validatedNext;
        continue;
      }
      break;
    }

    if (!upstream || !upstream.ok) {
      return res.status(404).end();
    }

    const rawContentType = (upstream.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(rawContentType)) {
      return res.status(415).end();
    }

    const contentLength = Number(upstream.headers.get("content-length") || "0");
    if (contentLength > 3 * 1024 * 1024) {
      return res.status(413).end();
    }

    const arrayBuffer = await upstream.arrayBuffer();
    if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > 3 * 1024 * 1024) {
      return res.status(404).end();
    }

    res.setHeader("Content-Type", rawContentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.send(Buffer.from(arrayBuffer));
  } catch {
    return res.status(502).end();
  }
});

// Configure Vite or Static Assets based on environment
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      plugins: [
        {
          name: "disable-vite-ws-when-hmr-off",
          transform(code, id) {
            if (id.includes("vite/dist/client/client.mjs")) {
              return code.replace(
                "transport.connect(createHMRHandler(handleMessage));",
                "/* HMR disabled: skip WebSocket connect */"
              );
            }
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware activated.");
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath, { redirect: false }));
    app.get("*", (req, res) => {
      const cleanRel = (req.path || "/")
        .replace(/^\/+/, "")
        .replace(/\/+$/, "");
      if (cleanRel) {
        const directHtml = path.resolve(distPath, `${cleanRel}.html`);
        if (directHtml.startsWith(distPath + path.sep) && fs.existsSync(directHtml)) {
          return res.sendFile(directHtml);
        }
        const nestedIndex = path.resolve(distPath, cleanRel, "index.html");
        if (nestedIndex.startsWith(distPath + path.sep) && fs.existsSync(nestedIndex)) {
          return res.sendFile(nestedIndex);
        }
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Serving static files from ${distPath}`);
  }

  app.listen(Number(port), "0.0.0.0", () => {
    console.log(`Digital PR & Marketing Agency Server launched at http://0.0.0.0:${port}`);
  });
}

setupServer().catch((err) => {
  console.error("Error launching server:", err);
});
