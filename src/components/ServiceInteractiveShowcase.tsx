import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  Globe,
  Search,
  ShieldAlert,
  ShieldCheck,
  Check,
  MessageCircle,
  AtSign,
  BadgeCheck,
  Monitor,
  Smartphone,
  Lock,
  ExternalLink,
  Newspaper,
  AlertCircle,
  Sparkles,
  Loader2,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import type {
  SubjectCategory,
  WikipediaReadinessReport,
} from "../../lib/wikipediaReadinessCore";

function safeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function safeImageSrc(raw?: string | null): string | null {
  if (!raw) return null;
  if (raw.startsWith("/api/knowledge-panel/image?")) return raw;
  return safeExternalUrl(raw);
}

interface ServiceInteractiveShowcaseProps {
  serviceId: string;
  whatsappNumber: string;
  onOpenBrief: () => void;
  onOpenKnowledgePanelTool?: () => void;
}

const OUTLET_PREVIEWS = [
  {
    id: "forbes",
    name: "Forbes",
    category: "Leadership & Business",
    timeline: "7–14 Days",
    reach: "140M+ monthly readers",
    syndication: "Apple News, Google Discover",
    headline: (brand: string) =>
      `How ${brand} Is Setting a New Standard Across Its Industry`,
    excerpt: (brand: string) =>
      `Backed by measurable client outcomes and steady growth, ${brand} has quietly built one of the strongest reputations in its sector—drawing attention from institutional partners and buyers alike.`,
    domain: "forbes.com/sites/business-leaders",
  },
  {
    id: "entrepreneur",
    name: "Entrepreneur",
    category: "Founders & Growth",
    timeline: "5–10 Days",
    reach: "45M+ monthly readers",
    syndication: "MSN, Yahoo Finance",
    headline: (brand: string) =>
      `Inside the Playbook Behind ${brand}'s Long-Term Trust and Growth`,
    excerpt: (brand: string) =>
      `In an era where buyers research founders online before replying to an email, ${brand} prioritized durable public credibility to turn cold outreach into warm inbound demand.`,
    domain: "entrepreneur.com/growing-a-business",
  },
  {
    id: "businessinsider",
    name: "Business Insider",
    category: "Markets & Strategy",
    timeline: "6–12 Days",
    reach: "115M+ monthly readers",
    syndication: "Yahoo Finance, MSN, Google News",
    headline: (brand: string) =>
      `Why Enterprise Buyers Are Paying Attention to ${brand} in 2026`,
    excerpt: (brand: string) =>
      `A closer look at the operational discipline, verified track record, and digital authority powering ${brand}'s expansion across global markets.`,
    domain: "businessinsider.com/executive-spotlight",
  },
  {
    id: "fastcompany",
    name: "Fast Company",
    category: "Innovation & Design",
    timeline: "7–14 Days",
    reach: "32M+ monthly readers",
    syndication: "Flipboard, Apple News",
    headline: (brand: string) =>
      `${brand} Shows Why Modern Companies Treat Search Trust as Infrastructure`,
    excerpt: (brand: string) =>
      `Rather than chasing short-lived ad trends, ${brand} focused on verified citations, clear storytelling, and fast product execution.`,
    domain: "fastcompany.com/innovation-leaders",
  },
  {
    id: "nypost",
    name: "New York Post",
    category: "Mainstream News",
    timeline: "3–7 Days",
    reach: "95M+ monthly readers",
    syndication: "Apple News, Dow Jones Wire",
    headline: (brand: string) =>
      `Rising Force: How ${brand} Built Nationwide Recognition`,
    excerpt: (brand: string) =>
      `With fast-growing public interest and verified press coverage, ${brand} has become a recognizable name well beyond its early circle.`,
    domain: "nypost.com/business-spotlight",
  },
];

const RECOVERY_STEPS = [
  {
    step: "01",
    day: "Day 1",
    title: "Notice & Lock Diagnosis",
    detail:
      "We inspect your exact suspension screen, appeal history, and linked contact records to verify clear grounds for restoration before accepting your case.",
  },
  {
    step: "02",
    day: "Days 1–2",
    title: "Partner Desk Escalation",
    detail:
      "Instead of repeating automated in-app forms that loop back rejections, your case brief goes directly into human partner review queues.",
  },
  {
    step: "03",
    day: "Days 3–6",
    title: "Human Policy Clearing",
    detail:
      "A human reviewer checks the flagged activity or false copyright/impersonation report and removes the wrongful restriction from your profile.",
  },
  {
    step: "04",
    day: "Day 7",
    title: "Full Access Restored",
    detail:
      "You sign back in with followers, posts, DMs, and ad permissions untouched—followed by a security walkthrough to prevent future locks.",
  },
];

export default function ServiceInteractiveShowcase({
  serviceId,
  whatsappNumber,
  onOpenBrief,
  onOpenKnowledgePanelTool,
}: ServiceInteractiveShowcaseProps) {
  const cleanPhone = whatsappNumber.replace("+", "").replace(/\s/g, "");
  const buildWhatsAppUrl = (text: string) =>
    `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
      text
    )}`;

  // 1. Live Wikipedia Search & Readiness state
  const [wikiSubject, setWikiSubject] = useState("");
  const [wikiRole, setWikiRole] = useState<SubjectCategory>("founder");
  const [wikiReport, setWikiReport] = useState<WikipediaReadinessReport | null>(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState<string | null>(null);
  const [wikiImgFailed, setWikiImgFailed] = useState(false);
  const wikiCacheRef = useRef<Map<string, WikipediaReadinessReport>>(new Map());
  const wikiAbortRef = useRef<AbortController | null>(null);

  // 2. Instagram Recovery state
  const [igHandle, setIgHandle] = useState("northstar_studio");
  const [igBanReason, setIgBanReason] = useState<
    "copyright" | "impersonation" | "tos"
  >("copyright");
  const [igRestored, setIgRestored] = useState<boolean>(true);
  const [activeRecoveryStep, setActiveRecoveryStep] = useState<number>(1);

  // 3. Username Claim state
  const [desiredHandle, setDesiredHandle] = useState("northstar");
  const [claimPlatform, setClaimPlatform] = useState<
    "Instagram" | "X" | "TikTok" | "YouTube"
  >("Instagram");
  const [claimAfterView, setClaimAfterView] = useState<boolean>(true);
  const [claimChecks, setClaimChecks] = useState({
    inactive: true,
    matchesBrand: true,
    hasDomainOrTm: true,
  });

  // 4. Meta Verification state
  const [verifyHandle, setVerifyHandle] = useState("northstar");
  const [verifyType, setVerifyType] = useState<
    "Founder / Public Figure" | "Company / Brand" | "Creator / Artist"
  >("Founder / Public Figure");
  const [verifyBadgeOn, setVerifyBadgeOn] = useState<boolean>(true);
  const [verifyCompareTab, setVerifyCompareTab] = useState<
    "preview" | "comparison"
  >("preview");

  // 5. News & PR state
  const [prBrandName, setPrBrandName] = useState("Northstar Studio");
  const [prOutletId, setPrOutletId] = useState("forbes");
  const [prViewMode, setPrViewMode] = useState<"article" | "google">(
    "article"
  );

  // 6. Web Development state
  const [webBrand, setWebBrand] = useState("Northstar Capital");
  const [webDevice, setWebDevice] = useState<"desktop" | "mobile">("desktop");
  const [webFocus, setWebFocus] = useState<
    "speed" | "conversion" | "seo"
  >("conversion");

  const cleanWikiName = wikiSubject.trim();
  const cleanIg = igHandle.replace(/^@+/, "").trim() || "northstar_studio";
  const cleanClaim =
    desiredHandle.replace(/^@+/, "").replace(/[^a-zA-Z0-9._]/g, "") ||
    "northstar";
  const cleanVerify = verifyHandle.replace(/^@+/, "").trim() || "northstar";
  const cleanPrBrand = prBrandName.trim() || "Northstar Studio";
  const cleanWebBrand = webBrand.trim() || "Northstar Capital";

  const selectedOutlet = useMemo(
    () =>
      OUTLET_PREVIEWS.find((o) => o.id === prOutletId) || OUTLET_PREVIEWS[0],
    [prOutletId]
  );

  const claimCheckCount =
    Number(claimChecks.inactive) +
    Number(claimChecks.matchesBrand) +
    Number(claimChecks.hasDomainOrTm);

  const executeLiveReadinessCheck = useCallback(
    async (targetName: string, category: SubjectCategory) => {
      const trimmed = targetName.trim();
      if (trimmed.length < 2) {
        setWikiError("Please enter at least 2 characters to run a live check.");
        return;
      }

      const cacheKey = `${trimmed.toLowerCase()}::${category}`;
      const cached = wikiCacheRef.current.get(cacheKey);
      if (cached) {
        setWikiReport(cached);
        setWikiError(null);
        setWikiImgFailed(false);
        return;
      }

      wikiAbortRef.current?.abort();
      const controller = new AbortController();
      wikiAbortRef.current = controller;

      setWikiLoading(true);
      setWikiError(null);
      setWikiImgFailed(false);

      try {
        let data: WikipediaReadinessReport | null = null;
        let usedApi = false;

        try {
          const res = await fetch("/api/wikipedia/readiness", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: trimmed, category }),
            signal: controller.signal,
          });
          const ct = res.headers.get("content-type") || "";
          if (ct.includes("application/json")) {
            const payload = await res.json();
            if (!res.ok) {
              throw new Error(payload?.error || "Live check failed.");
            }
            data = payload as WikipediaReadinessReport;
            usedApi = true;
          }
        } catch (apiErr: any) {
          if (apiErr?.name === "AbortError") throw apiErr;
          if (usedApi) throw apiErr;
        }

        // Static-host fallback (zero backend required): lazy-loaded browser CORS queries
        if (!data) {
          const { runWikipediaReadinessCheck } = await import(
            "../../lib/wikipediaReadinessCore"
          );
          data = await runWikipediaReadinessCheck({
            query: trimmed,
            category,
            browserCors: true,
          });
        }

        if (controller.signal.aborted) return;
        wikiCacheRef.current.set(cacheKey, data);
        setWikiReport(data);
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        setWikiError(
          err?.message || "Could not reach live search right now. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setWikiLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      wikiAbortRef.current?.abort();
    };
  }, []);

  // ---------------------------------------------------------------------------
  // 1. WIKIPEDIA LIVE GOOGLE SEARCH & READINESS LAB
  // ---------------------------------------------------------------------------
  if (serviceId === "wikipedia") {
    const activeQuery = wikiReport?.query || cleanWikiName || "Your Name or Brand";
    const evaluation = wikiReport?.readiness;
    const primaryEntity = wikiReport?.knowledgePanel.primaryEntity || null;
    const exactWikiPage = wikiReport?.wikipedia.exactPage || null;
    const newsArticles = wikiReport?.newsCoverage.articles || [];
    const entityImage = safeImageSrc(
      primaryEntity?.imageUrl || exactWikiPage?.thumbnailUrl
    );
    const googleUrl =
      safeExternalUrl(wikiReport?.googleSearchUrl) ||
      `https://www.google.com/search?q=${encodeURIComponent(activeQuery)}`;
    const knowledgePanelUrl =
      safeExternalUrl(primaryEntity?.googleSearchUrl) ||
      (primaryEntity?.kgmid
        ? `https://www.google.com/search?kgmid=${encodeURIComponent(primaryEntity.kgmid)}`
        : googleUrl);
    const newsUrl =
      safeExternalUrl(wikiReport?.newsSearchUrl) ||
      `https://news.google.com/search?q=${encodeURIComponent(`"${activeQuery}"`)}`;

    const verdictStyles =
      evaluation?.verdict === "Page Already Live" ||
      evaluation?.verdict === "Strong Candidate"
        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
        : evaluation?.verdict === "Needs More Press"
        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30"
        : "bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700";

    const whatsappSummaryText = evaluation
      ? `Hello Notorious Digital Media, I just ran a Live Wikipedia Readiness Check for "${activeQuery}" (${wikiRole}).\n\n• Readiness Score: ${evaluation.score}% (${evaluation.verdict})\n• Live Wikipedia Page: ${
          wikiReport?.wikipedia.existsExact ? "Already Exists" : "Not Created Yet"
        }\n• News Sources Indexed: ${
          wikiReport?.newsCoverage.totalFound || 0
        } articles across ${
          wikiReport?.newsCoverage.uniqueSources.length || 0
        } outlets\n• Google Knowledge Panel: ${
          wikiReport?.knowledgePanel.found ? "Active" : "Not Indexed"
        }\n• Recommended Plan: ${evaluation.recommendedPlan}\n\nPlease review my case and let me know the next steps.`
      : `Hello Notorious Digital Media, I would like a Wikipedia eligibility check for "${cleanWikiName}".`;

    return (
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full"
        id="service-interactive-showcase"
      >
        <div className="rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-7 lg:p-8 shadow-sm">
          {/* Header */}
          <div className="pb-6 mb-6 border-b border-zinc-200/80 dark:border-zinc-800">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1.5">
                Live Search &amp; Readiness Check
              </p>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                Live Google Search &amp; Wikipedia Readiness Audit
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Enter any name or brand to inspect real Wikipedia records, live Google News press
                citations, and Google Knowledge Panel signals—plus an instant readiness score.
              </p>
            </div>
          </div>

          {/* Search Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeLiveReadinessCheck(wikiSubject, wikiRole);
            }}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6"
          >
            <div className="md:col-span-6 relative flex items-center">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
              <input
                id="wiki-live-query"
                type="text"
                maxLength={80}
                value={wikiSubject}
                onChange={(e) => setWikiSubject(e.target.value)}
                placeholder="Enter your name, company, or public figure..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="wiki-live-category" className="sr-only">
                Subject Category
              </label>
              <select
                id="wiki-live-category"
                value={wikiRole}
                onChange={(e) => setWikiRole(e.target.value as SubjectCategory)}
                className="w-full px-3.5 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="founder">Founder / Executive</option>
                <option value="company">Company / Brand</option>
                <option value="author">Author / Public Figure</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={wikiLoading}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer touch-manipulation"
              >
                {wikiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Checking Live...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 shrink-0" />
                    <span>Run Live Check</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {wikiError && (
            <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{wikiError}</span>
            </div>
          )}

          {/* Evidence Summary Bar */}
          {wikiReport && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Wikipedia Status
                </span>
                <span
                  className={`text-xs font-semibold ${
                    wikiReport.wikipedia.existsExact
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {wikiReport.wikipedia.existsExact
                    ? "Live Page Found"
                    : "No Exact Page Yet"}
                </span>
              </div>

              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Google News Press
                </span>
                <span className="text-xs font-semibold tabular-nums text-zinc-950 dark:text-white">
                  {wikiReport.newsCoverage.totalFound} articles ·{" "}
                  {wikiReport.newsCoverage.uniqueSources.length} outlets
                </span>
              </div>

              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Knowledge Panel
                </span>
                <span
                  className={`text-xs font-semibold ${
                    wikiReport.knowledgePanel.found
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {wikiReport.knowledgePanel.found
                    ? `Active (${wikiReport.knowledgePanel.primaryEntity?.kgmid || "KG"})`
                    : wikiReport.knowledgePanel.primaryEntity?.wikidataId
                    ? `Wikidata (${wikiReport.knowledgePanel.primaryEntity.wikidataId})`
                    : "Not Indexed Yet"}
                </span>
              </div>
            </div>
          )}

          {/* Main 2-Column Interactive Google Simulation + Readiness Verdict */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 cols: Live Google Search Simulation */}
            <div className="lg:col-span-7 rounded-2xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200/90 dark:border-zinc-800 overflow-hidden">
              {/* Browser Address Bar */}
              <div className="px-4 py-2.5 bg-zinc-100 dark:bg-zinc-900/90 border-b border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                </div>
                <div className="flex-1 max-w-md mx-auto bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 rounded-lg px-3 py-1 text-[11px] font-mono text-zinc-600 dark:text-zinc-400 truncate text-center">
                  {wikiReport?.query || cleanWikiName
                    ? `google.com/search?q=${encodeURIComponent(wikiReport?.query || cleanWikiName)}`
                    : "google.com/search"}
                </div>
                {wikiReport ? (
                  <a
                    href={googleUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden sm:inline shrink-0">
                    Live Audit
                  </span>
                )}
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                {wikiLoading ? (
                  <div className="space-y-3 py-4">
                    <div className="h-24 rounded-xl bg-zinc-200/70 dark:bg-zinc-900" />
                    <div className="h-20 rounded-xl bg-zinc-200/70 dark:bg-zinc-900" />
                    <div className="h-20 rounded-xl bg-zinc-200/70 dark:bg-zinc-900" />
                  </div>
                ) : !wikiReport ? (
                  <div className="space-y-3 py-2">
                    <div className="rounded-xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 p-4">
                      <p className="text-xs font-semibold text-zinc-950 dark:text-white mb-1">
                        Ready for Live Search Check
                      </p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        Type any founder, public figure, or company name above and select{" "}
                        <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                          Run Live Check
                        </span>{" "}
                        to view live search results and Wikipedia eligibility.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        {
                          title: "Wikipedia Lookup",
                          detail: "Checks live English Wikipedia & related mentions",
                        },
                        {
                          title: "Google News Scan",
                          detail: "Pulls indexed news citations & publication count",
                        },
                        {
                          title: "Knowledge Graph",
                          detail: "Verifies active Google Panel & Wikidata records",
                        },
                      ].map((item) => (
                        <div
                          key={item.title}
                          className="rounded-xl bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-zinc-800 p-3.5"
                        >
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {item.title}
                          </div>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
                            {item.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Google Search Slot 1: Real Wikipedia Match OR Available Slot Preview */}
                    {exactWikiPage ? (
                      <div className="rounded-xl bg-white dark:bg-[#111114] border border-emerald-500/35 p-4">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            en.wikipedia.org › wiki ›{" "}
                            {exactWikiPage.title.replace(/\s+/g, "_")}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded shrink-0">
                            Live on Wikipedia
                          </span>
                        </div>
                        <a
                          href={safeExternalUrl(exactWikiPage.url) || googleUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm sm:text-base font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1.5"
                        >
                          <span>{exactWikiPage.title} - Wikipedia</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </a>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed line-clamp-3">
                          {exactWikiPage.extract || exactWikiPage.snippet}
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-white dark:bg-[#111114] border border-dashed border-blue-500/45 p-4">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            en.wikipedia.org › wiki ›{" "}
                            {activeQuery.replace(/\s+/g, "_")}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300 bg-blue-500/10 border border-blue-500/25 px-2 py-0.5 rounded shrink-0">
                            Available Page Slot
                          </span>
                        </div>
                        <div className="text-sm sm:text-base font-semibold text-blue-700 dark:text-blue-400 truncate">
                          {activeQuery} - Wikipedia
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                          No live English Wikipedia article exists under this exact title yet. Once drafted from neutral secondary citations, this position establishes top-page search authority.
                        </p>
                      </div>
                    )}

                    {/* Google Search Slot 2+: Live Google News Citations */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          <Newspaper className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          <span>Live Google News &amp; Media Citations</span>
                        </div>
                        <a
                          href={newsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-zinc-500 hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1"
                        >
                          <span>Google News</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      {newsArticles.length > 0 ? (
                        newsArticles.slice(0, 4).map((article, idx) => {
                          const href = safeExternalUrl(article.url);
                          return (
                            <div
                              key={`${article.url}-${idx}`}
                              className="rounded-xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 p-3.5 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
                            >
                              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 mb-0.5">
                                <span className="truncate font-medium text-zinc-700 dark:text-zinc-300">
                                  {article.source}
                                  {article.domain ? ` · ${article.domain}` : ""}
                                </span>
                                <span className="shrink-0 tabular-nums">
                                  {article.publishedAt}
                                </span>
                              </div>
                              {href ? (
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline leading-snug block"
                                >
                                  {article.title}
                                </a>
                              ) : (
                                <p className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-snug">
                                  {article.title}
                                </p>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <div className="rounded-xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 p-4 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          No recent independent articles were returned on Google News for{" "}
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                            &quot;{activeQuery}&quot;
                          </span>
                          . Because Wikipedia editors require verifiable secondary press before accepting a biography or company entry, building 3–5 reliable articles is step one.
                        </div>
                      )}
                    </div>

                    {/* Related Wikipedia Mentions (when any) */}
                    {wikiReport.wikipedia.relatedPages.length > 0 && (
                      <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
                        <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                          Related Wikipedia entries mentioning &quot;{activeQuery}&quot;:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {wikiReport.wikipedia.relatedPages.slice(0, 3).map((rel) => (
                            <a
                              key={rel.title}
                              href={safeExternalUrl(rel.url) || googleUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] px-2.5 py-1 rounded-md bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-blue-500/40 inline-flex items-center gap-1"
                            >
                              <span>{rel.title}</span>
                              <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Right 5 cols: Live Knowledge Panel + Readiness Verdict */}
            <div className="lg:col-span-5 space-y-4">
              {!wikiReport ? (
                <div className="rounded-2xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200/90 dark:border-zinc-800 p-5 space-y-4">
                  <div className="flex items-start gap-3 pb-3 border-b border-zinc-200/80 dark:border-zinc-800">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold font-display text-zinc-950 dark:text-white">
                        Wikipedia Readiness Score
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Live audit powered by search signals &amp; editorial checks
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Detects if an active Wikipedia page or disambiguation exists</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Counts independent Google News coverage and outlet diversity</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Recommends exact next steps and best matching package tier</span>
                    </li>
                  </ul>

                  <div className="pt-1 space-y-2">
                    <a
                      href={buildWhatsAppUrl(whatsappSummaryText)}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3 px-4 rounded-xl bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors touch-manipulation"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
                      <span>Request Free Eligibility Check</span>
                    </a>

                    {onOpenKnowledgePanelTool && (
                      <button
                        type="button"
                        onClick={onOpenKnowledgePanelTool}
                        className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-[#111114] hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer touch-manipulation"
                      >
                        <Search className="w-3.5 h-3.5 shrink-0" />
                        <span>Deep Knowledge Panel Checker</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {/* Live Google Knowledge Panel Card */}
                  <div className="rounded-2xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200/90 dark:border-zinc-800 p-4">
                    <div className="flex items-start justify-between gap-3 pb-3 mb-3 border-b border-zinc-200/80 dark:border-zinc-800">
                      <div className="flex items-center gap-3 min-w-0">
                        {entityImage && !wikiImgFailed ? (
                          <img
                            src={entityImage}
                            alt={primaryEntity?.name || activeQuery}
                            referrerPolicy="no-referrer"
                            onError={() => setWikiImgFailed(true)}
                            className="w-11 h-11 rounded-xl object-cover bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0">
                            <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-base font-bold font-display text-zinc-950 dark:text-white truncate">
                            {primaryEntity?.name || activeQuery}
                          </h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                            {primaryEntity?.description ||
                              (wikiRole === "company"
                                ? "Company / Organization"
                                : wikiRole === "author"
                                ? "Author / Public Figure"
                                : "Founder / Executive")}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${
                          wikiReport.knowledgePanel.found
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                            : "bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-300/70 dark:border-zinc-700"
                        }`}
                      >
                        {wikiReport.knowledgePanel.found ? "KG Live" : "No Panel"}
                      </span>
                    </div>

                    {primaryEntity?.detailedDescription ? (
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-3 mb-2.5">
                        {primaryEntity.detailedDescription}
                      </p>
                    ) : (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-2.5">
                        {wikiReport.knowledgePanel.found
                          ? "Google recognizes this entity in the Knowledge Graph. Linking an official Wikipedia entry reinforces panel authority."
                          : "No active Google Knowledge Panel detected yet. Publishing Wikipedia + Wikidata creates the structured signal Google uses to generate this card."}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                      {primaryEntity?.kgmid && (
                        <span className="font-mono bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 px-2 py-0.5 rounded">
                          {primaryEntity.kgmid}
                        </span>
                      )}
                      {primaryEntity?.officialWebsite &&
                        safeExternalUrl(primaryEntity.officialWebsite) && (
                          <a
                            href={safeExternalUrl(primaryEntity.officialWebsite)!}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                          >
                            <span>Official Site</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                    </div>

                    {wikiReport.knowledgePanel.found && (
                      <a
                        href={knowledgePanelUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3.5 w-full py-2.5 px-4 rounded-xl bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
                      >
                        <span>Visit Knowledge Panel</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}
                  </div>

                  {/* Readiness Evaluation Card */}
                  {evaluation && (
                    <div className="rounded-2xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200/90 dark:border-zinc-800 p-4 space-y-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                            <span>
                              {evaluation.aiPowered
                                ? "Wikipedia Readiness Evaluation"
                                : "Live Search Readiness Audit"}
                            </span>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-bold font-display tabular-nums text-zinc-950 dark:text-white">
                              {evaluation.score}%
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${verdictStyles}`}
                            >
                              {evaluation.verdict}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            Suggested Tier
                          </div>
                          <div className="text-sm font-bold font-display text-blue-600 dark:text-blue-400">
                            {evaluation.recommendedPlan} Plan
                          </div>
                        </div>
                      </div>

                      {/* Score Bar */}
                      <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-600 transition-all duration-300"
                          style={{ width: `${evaluation.score}%` }}
                        />
                      </div>

                      <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                        {evaluation.summary}
                      </p>

                      {/* Strengths & Gaps */}
                      <div className="space-y-2 pt-1">
                        {evaluation.strengths.slice(0, 2).map((s, i) => (
                          <div
                            key={`s-${i}`}
                            className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span>{s}</span>
                          </div>
                        ))}
                        {evaluation.gaps.slice(0, 2).map((g, i) => (
                          <div
                            key={`g-${i}`}
                            className="flex items-start gap-2 text-xs text-zinc-600 dark:text-zinc-400"
                          >
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <span>{g}</span>
                          </div>
                        ))}
                      </div>

                      {/* Actionable Next Steps */}
                      {evaluation.nextSteps.length > 0 && (
                        <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            Recommended Next Steps
                          </p>
                          <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                            {evaluation.nextSteps.slice(0, 2).map((step, idx) => (
                              <li key={`step-${idx}`} className="flex items-start gap-2">
                                <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400 shrink-0">
                                  0{idx + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* CTAs */}
                      <div className="pt-2 space-y-2">
                        <a
                          href={buildWhatsAppUrl(whatsappSummaryText)}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors touch-manipulation"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" />
                          <span>Send {activeQuery} Audit to WhatsApp</span>
                        </a>

                        {onOpenKnowledgePanelTool && (
                          <button
                            type="button"
                            onClick={onOpenKnowledgePanelTool}
                            className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-[#111114] hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer touch-manipulation"
                          >
                            <Search className="w-3.5 h-3.5 shrink-0" />
                            <span>Deep Knowledge Panel Checker</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. INSTAGRAM ACCOUNT RECOVERY INTERACTIVE RESTORATION LAB
  // ---------------------------------------------------------------------------
  if (serviceId === "instagram-unban") {
    const activeStage = RECOVERY_STEPS[activeRecoveryStep] || RECOVERY_STEPS[0];
    const reasonLabel =
      igBanReason === "copyright"
        ? "Copyright or Trademark Flag"
        : igBanReason === "impersonation"
        ? "Impersonation / ID Verification Lock"
        : "Community Guidelines Suspension";

    return (
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full"
        id="service-interactive-showcase"
      >
        <div className="rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-7 lg:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-6 border-b border-zinc-200/80 dark:border-zinc-800">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1.5">
                Interactive Recovery Simulator
              </p>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                Inspect how we take your account from disabled back to live
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Enter your username, flip between Disabled and Restored states,
                and step through our direct partner escalation workflow.
              </p>
            </div>

            {/* State Flip Toggle */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shrink-0 self-start lg:self-end">
              <button
                type="button"
                onClick={() => setIgRestored(false)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                  !igRestored
                    ? "bg-white dark:bg-zinc-800 text-rose-600 dark:text-rose-400 shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                Before (Disabled)
              </button>
              <button
                type="button"
                onClick={() => setIgRestored(true)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                  igRestored
                    ? "bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                After (Restored)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Interactive Controls & Escalation Timeline */}
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ig-recovery-handle"
                    className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                  >
                    Affected Username
                  </label>
                  <input
                    id="ig-recovery-handle"
                    type="text"
                    maxLength={32}
                    value={igHandle}
                    onChange={(e) => setIgHandle(e.target.value)}
                    placeholder="yourbrand"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ig-recovery-reason"
                    className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                  >
                    Suspension Notice
                  </label>
                  <select
                    id="ig-recovery-reason"
                    value={igBanReason}
                    onChange={(e) =>
                      setIgBanReason(
                        e.target.value as "copyright" | "impersonation" | "tos"
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="copyright">Copyright / Trademark Claim</option>
                    <option value="impersonation">Impersonation / ID Check</option>
                    <option value="tos">Community Guidelines Lock</option>
                  </select>
                </div>
              </div>

              {/* Interactive 4-Day Escalation Stepper */}
              <div>
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                  Click any stage to inspect the human escalation timeline:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                  {RECOVERY_STEPS.map((st, idx) => {
                    const active = idx === activeRecoveryStep;
                    return (
                      <button
                        key={st.step}
                        type="button"
                        onClick={() => setActiveRecoveryStep(idx)}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer touch-manipulation ${
                          active
                            ? "bg-zinc-950 dark:bg-white border-zinc-950 dark:border-white text-white dark:text-zinc-950"
                            : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                        }`}
                      >
                        <div className="text-[11px] font-mono opacity-75">
                          {st.day}
                        </div>
                        <div className="text-xs font-semibold font-display mt-0.5 truncate">
                          {st.title}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 p-4">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-zinc-950 dark:text-white">
                      {activeStage.step}. {activeStage.title}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400 font-mono">
                      {activeStage.day}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {activeStage.detail}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href={buildWhatsAppUrl(
                    `Hello Notorious Digital Media, my Instagram account @${cleanIg} is disabled (${reasonLabel}). Could we review my case for human partner escalation?`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap touch-manipulation"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Review @{cleanIg} on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenBrief}
                  className="px-5 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white transition-colors cursor-pointer touch-manipulation"
                >
                  Submit Ban Details
                </button>
              </div>
            </div>

            {/* Right Interactive Phone Screen Simulation */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-sm rounded-3xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 p-5 shadow-xs">
                {!igRestored ? (
                  <div className="text-center py-6 space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
                      <ShieldAlert className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                        @{cleanIg}
                      </p>
                      <h3 className="text-base font-bold font-display text-zinc-950 dark:text-white mt-1">
                        Your account has been disabled
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                        Restricted under <span className="font-medium text-zinc-800 dark:text-zinc-200">{reasonLabel}</span>. Automated in-app appeals typically stay stalled here without human review.
                      </p>
                    </div>
                    <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span>Followers: Hidden</span>
                      <span>DMs &amp; Posts: Locked</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-emerald-500 text-white font-display font-bold text-base flex items-center justify-center shrink-0">
                          {cleanIg.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-zinc-950 dark:text-white truncate">
                              @{cleanIg}
                            </span>
                            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          </div>
                          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                            Active &amp; Restored
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-zinc-200/80 dark:border-zinc-800 text-center">
                      <div>
                        <div className="text-sm font-bold font-display tabular-nums text-zinc-950 dark:text-white">
                          100%
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          Posts intact
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-bold font-display tabular-nums text-zinc-950 dark:text-white">
                          100%
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          Followers kept
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-bold font-display tabular-nums text-zinc-950 dark:text-white">
                          Intact
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          DMs &amp; Ads
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      Every post, follower connection, message thread, and connected ad account remains preserved when human reviewers lift the lock.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. USERNAME CLAIM INTERACTIVE HANDLE SWAP & ELIGIBILITY CHECKER
  // ---------------------------------------------------------------------------
  if (serviceId === "username-claim") {
    return (
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full"
        id="service-interactive-showcase"
      >
        <div className="rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-7 lg:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-6 border-b border-zinc-200/80 dark:border-zinc-800">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-1.5">
                Interactive Handle Studio
              </p>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                Preview your exact brand handle before we claim it
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Type the clean handle you want, choose a platform, and see the
                before-and-after swap onto your live profile with zero lost followers.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shrink-0 self-start lg:self-end">
              {(["Instagram", "X", "TikTok", "YouTube"] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setClaimPlatform(plat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                    claimPlatform === plat
                      ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                  }`}
                >
                  {plat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Controls + Interactive Checklist */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <label
                  htmlFor="desired-claim-handle"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                >
                  Exact Handle You Want ({claimPlatform})
                </label>
                <div className="relative flex items-center">
                  <AtSign className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="desired-claim-handle"
                    type="text"
                    maxLength={28}
                    value={desiredHandle}
                    onChange={(e) => setDesiredHandle(e.target.value)}
                    placeholder="northstar"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Interactive Claim Readiness Self-Check ({claimCheckCount}/3 matched):
                </p>
                {[
                  {
                    key: "inactive" as const,
                    label: "Current handle holder appears dormant / no recent posts",
                  },
                  {
                    key: "matchesBrand" as const,
                    label: "Handle matches your official brand, stage, or legal name",
                  },
                  {
                    key: "hasDomainOrTm" as const,
                    label: "You own the matching website domain or trademark filing",
                  },
                ].map((chk) => {
                  const checked = claimChecks[chk.key];
                  return (
                    <button
                      key={chk.key}
                      type="button"
                      onClick={() =>
                        setClaimChecks((prev) => ({
                          ...prev,
                          [chk.key]: !prev[chk.key],
                        }))
                      }
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-left flex items-center gap-2.5 transition-colors cursor-pointer touch-manipulation ${
                        checked
                          ? "bg-sky-500/10 border-sky-500/35 text-zinc-950 dark:text-white"
                          : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                          checked
                            ? "bg-sky-600 text-white"
                            : "border border-zinc-300 dark:border-zinc-700"
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </span>
                      <span>{chk.label}</span>
                    </button>
                  );
                })}
              </div>

              <a
                href={buildWhatsAppUrl(
                  `Hello Notorious Digital Media, please check availability to claim @${cleanClaim} on ${claimPlatform} (${claimCheckCount}/3 readiness checks matched).`
                )}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors touch-manipulation"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Check @{cleanClaim} Availability on WhatsApp</span>
              </a>
            </div>

            {/* Live Before vs After Profile Handle Comparison */}
            <div className="lg:col-span-6 rounded-2xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200/90 dark:border-zinc-800 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-950 dark:text-white">
                  {claimPlatform} Profile Preview
                </span>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={() => setClaimAfterView(false)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                      !claimAfterView
                        ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white"
                        : "text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    Before
                  </button>
                  <button
                    type="button"
                    onClick={() => setClaimAfterView(true)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                      claimAfterView
                        ? "bg-white dark:bg-zinc-800 text-sky-600 dark:text-sky-400"
                        : "text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    After Claim
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-4">
                <div className="flex items-center gap-3.5 mb-3">
                  <div className="w-12 h-12 rounded-full bg-sky-600 text-white font-display font-bold flex items-center justify-center shrink-0">
                    {cleanClaim.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm sm:text-base font-bold font-mono text-zinc-950 dark:text-white truncate">
                      @
                      {claimAfterView
                        ? cleanClaim
                        : `${cleanClaim}_official_2025`}
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {claimAfterView
                        ? `Exact match transferred onto your active ${claimPlatform} profile`
                        : "Underscores, suffixes, and numbers dilute customer search"}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                  <span>All existing followers kept</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    {claimCheckCount >= 2 ? "Strong Claim Fit (1 Week)" : "24h Check Available"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. META / SOCIAL VERIFICATION LIVE BADGE & VALUE COMPARISON LAB
  // ---------------------------------------------------------------------------
  if (serviceId === "meta-verify") {
    return (
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full"
        id="service-interactive-showcase"
      >
        <div className="rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-7 lg:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-6 border-b border-zinc-200/80 dark:border-zinc-800">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1.5">
                Interactive Badge Preview
              </p>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                Preview your verified profile &amp; compare badge options
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Test your username with the official blue checkmark in search
                dropdowns and profile headers, and compare press-backed
                verification against monthly paid subscriptions.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shrink-0 self-start lg:self-end">
              <button
                type="button"
                onClick={() => setVerifyCompareTab("preview")}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                  verifyCompareTab === "preview"
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                Live Search Preview
              </button>
              <button
                type="button"
                onClick={() => setVerifyCompareTab("comparison")}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                  verifyCompareTab === "comparison"
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                Legacy vs Monthly
              </button>
            </div>
          </div>

          {verifyCompareTab === "preview" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <label
                    htmlFor="verify-handle-input"
                    className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                  >
                    Account Handle
                  </label>
                  <input
                    id="verify-handle-input"
                    type="text"
                    maxLength={32}
                    value={verifyHandle}
                    onChange={(e) => setVerifyHandle(e.target.value)}
                    placeholder="yourbrand"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="verify-category-select"
                    className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                  >
                    Account Category
                  </label>
                  <select
                    id="verify-category-select"
                    value={verifyType}
                    onChange={(e) =>
                      setVerifyType(
                        e.target.value as
                          | "Founder / Public Figure"
                          | "Company / Brand"
                          | "Creator / Artist"
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Founder / Public Figure">
                      Founder / Public Figure
                    </option>
                    <option value="Company / Brand">Company / Brand</option>
                    <option value="Creator / Artist">Creator / Artist</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setVerifyBadgeOn((v) => !v)}
                  className={`w-full py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer touch-manipulation ${
                    verifyBadgeOn
                      ? "bg-blue-500/10 border-blue-500/35 text-blue-700 dark:text-blue-300"
                      : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  <span>Preview Blue Checkmark Status</span>
                  <span>{verifyBadgeOn ? "Verified On" : "Verified Off"}</span>
                </button>

                <a
                  href={buildWhatsAppUrl(
                    `Hello Notorious Digital Media, please review @${cleanVerify} (${verifyType}) for permanent press-backed Meta verification.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors touch-manipulation"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Check @{cleanVerify} Readiness on WhatsApp</span>
                </a>
              </div>

              <div className="lg:col-span-7 rounded-2xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200/90 dark:border-zinc-800 p-5 space-y-3">
                <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Live Search Dropdown Simulation
                </p>

                {/* Primary Authentic Result */}
                <div className="rounded-xl bg-white dark:bg-[#111114] border border-blue-500/35 p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-display font-bold flex items-center justify-center shrink-0">
                      {cleanVerify.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-zinc-950 dark:text-white truncate">
                          @{cleanVerify}
                        </span>
                        {verifyBadgeOn && (
                          <BadgeCheck className="w-4 h-4 text-blue-500 fill-blue-500/15 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        {verifyType} · Official Page
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 shrink-0">
                    {verifyBadgeOn ? "Verified" : "Unverified"}
                  </span>
                </div>

                {/* Copycat Noise */}
                <div className="rounded-xl bg-white/60 dark:bg-[#111114]/60 border border-zinc-200/70 dark:border-zinc-800/70 p-3 flex items-center justify-between gap-3 opacity-70">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-bold flex items-center justify-center shrink-0">
                      {cleanVerify.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate block">
                        @{cleanVerify}_backup_page
                      </span>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                        Lookalike / Copycat Account
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-zinc-400 shrink-0">
                    Filtered out
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 p-5">
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">
                  Legacy Press-Backed Verification (Our Service)
                </p>
                <h3 className="text-base font-bold font-display text-zinc-950 dark:text-white mb-3">
                  Permanent credibility with zero recurring fee
                </h3>
                <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>Works for brand names, companies, and stage names</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>No monthly subscription lock-in after approval</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>Backed by real independent press coverage</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 p-5">
                <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                  Standard Paid Meta Subscription
                </p>
                <h3 className="text-base font-bold font-display text-zinc-950 dark:text-white mb-3">
                  Rented badge tied to personal ID
                </h3>
                <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <li>· Requires paying every single month indefinitely</li>
                  <li>· Restricts display names to legal government ID</li>
                  <li>· Disappears the moment subscription billing stops</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 5. PRESS & MEDIA COVERAGE INTERACTIVE ARTICLE & SERP SIMULATOR
  // ---------------------------------------------------------------------------
  if (serviceId === "news-pr") {
    return (
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full"
        id="service-interactive-showcase"
      >
        <div className="rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-7 lg:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-6 border-b border-zinc-200/80 dark:border-zinc-800">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1.5">
                Interactive Editorial Preview
              </p>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                Preview your story in top business publications
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Enter your brand or founder name and select an outlet to see your
                custom headline, Google Search ranking preview, and delivery details.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shrink-0 self-start lg:self-end">
              <button
                type="button"
                onClick={() => setPrViewMode("article")}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                  prViewMode === "article"
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                Article Preview
              </button>
              <button
                type="button"
                onClick={() => setPrViewMode("google")}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                  prViewMode === "google"
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                Google Page 1 Result
              </button>
            </div>
          </div>

          {/* Outlet Selector Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-4">
              <div>
                <label
                  htmlFor="pr-brand-input"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                >
                  Brand or Founder Name
                </label>
                <input
                  id="pr-brand-input"
                  type="text"
                  maxLength={44}
                  value={prBrandName}
                  onChange={(e) => setPrBrandName(e.target.value)}
                  placeholder="Northstar Studio"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Select Target Publication
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {OUTLET_PREVIEWS.map((outlet) => (
                    <button
                      key={outlet.id}
                      type="button"
                      onClick={() => setPrOutletId(outlet.id)}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between transition-colors cursor-pointer touch-manipulation ${
                        prOutletId === outlet.id
                          ? "bg-zinc-950 dark:bg-white border-zinc-950 dark:border-white text-white dark:text-zinc-950 font-semibold"
                          : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                      }`}
                    >
                      <span>{outlet.name}</span>
                      <span className="opacity-70 font-normal">
                        {outlet.timeline}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <a
                href={buildWhatsAppUrl(
                  `Hello Notorious Digital Media, I would like to feature ${cleanPrBrand} in ${selectedOutlet.name}. Please share rates and open slots.`
                )}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors touch-manipulation"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Inquire About {selectedOutlet.name}</span>
              </a>
            </div>

            {/* Live Editorial Feature Mockup */}
            <div className="lg:col-span-8 rounded-2xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200/90 dark:border-zinc-800 p-5 sm:p-6">
              {prViewMode === "article" ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                    <span className="text-lg font-serif font-bold tracking-tight text-zinc-950 dark:text-white">
                      {selectedOutlet.name}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {selectedOutlet.category} · {selectedOutlet.reach}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white leading-snug">
                    {selectedOutlet.headline(cleanPrBrand)}
                  </h3>

                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {selectedOutlet.excerpt(cleanPrBrand)}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-zinc-200/80 dark:border-zinc-800 text-xs">
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">
                        Syndication
                      </span>
                      <span className="font-medium text-zinc-900 dark:text-zinc-200">
                        {selectedOutlet.syndication}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">
                        Estimated Timeline
                      </span>
                      <span className="font-medium text-zinc-900 dark:text-zinc-200">
                        {selectedOutlet.timeline}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">
                        Editorial Approval
                      </span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        Full draft review first
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Google Search Preview for &quot;{cleanPrBrand}&quot;
                  </p>
                  <div className="rounded-xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-4 space-y-1.5">
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      https://www.{selectedOutlet.domain}
                    </div>
                    <div className="text-base font-medium text-blue-700 dark:text-blue-400">
                      {selectedOutlet.headline(cleanPrBrand)} — {selectedOutlet.name}
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {selectedOutlet.excerpt(cleanPrBrand)}
                    </p>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Permanent publication URLs stay indexed on Google and qualify as independent references for Wikipedia and social verification.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 6. WEB DEVELOPMENT INTERACTIVE DEVICE & CONVERSION LAB
  // ---------------------------------------------------------------------------
  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full"
      id="service-interactive-showcase"
    >
      <div className="rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-7 lg:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-6 border-b border-zinc-200/80 dark:border-zinc-800">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
              Interactive Architecture Studio
            </p>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
              Test how your custom website adapts across screens
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
              Type your company name, switch between Desktop and Mobile layouts,
              and inspect how we structure speed, SEO, and client conversions.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shrink-0 self-start lg:self-end">
            <button
              type="button"
              onClick={() => setWebDevice("desktop")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                webDevice === "desktop"
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setWebDevice("mobile")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                webDevice === "mobile"
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div>
              <label
                htmlFor="web-brand-input"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
              >
                Your Brand or Company
              </label>
              <input
                id="web-brand-input"
                type="text"
                maxLength={40}
                value={webBrand}
                onChange={(e) => setWebBrand(e.target.value)}
                placeholder="Northstar Capital"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                Inspect Build Layer
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  {
                    id: "conversion" as const,
                    title: "Client Inquiry Flow",
                    metric: "Direct WhatsApp & quote funnel",
                  },
                  {
                    id: "speed" as const,
                    title: "React + Edge Performance",
                    metric: "98/100 average Lighthouse score",
                  },
                  {
                    id: "seo" as const,
                    title: "Search & OpenGraph Schema",
                    metric: "Structured for Google & previews",
                  },
                ].map((layer) => (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setWebFocus(layer.id)}
                    className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer touch-manipulation ${
                      webFocus === layer.id
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                    }`}
                  >
                    <div className="text-xs font-semibold">{layer.title}</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        webFocus === layer.id
                          ? "text-emerald-100"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {layer.metric}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                `Hello Notorious Digital Media, I'd like to discuss a custom website for ${cleanWebBrand} with strong ${webFocus} focus.`
              )}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors touch-manipulation"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Plan {cleanWebBrand}&apos;s Site on WhatsApp</span>
            </a>
          </div>

          <div className="lg:col-span-8 flex justify-center">
            <div
              className={`rounded-2xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 overflow-hidden transition-all duration-200 ${
                webDevice === "mobile" ? "w-full max-w-[330px]" : "w-full"
              }`}
            >
              {/* Mock Browser Bar */}
              <div className="px-4 py-2.5 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                <span className="truncate">
                  https://{cleanWebBrand.toLowerCase().replace(/[^a-z0-9]/g, "") || "brand"}.com
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Lock className="w-3 h-3" />
                  HTTPS
                </span>
              </div>

              {/* Miniature Custom Site Body */}
              <div className="p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200/70 dark:border-zinc-800">
                  <span className="text-xs font-bold font-display text-zinc-950 dark:text-white truncate">
                    {cleanWebBrand}
                  </span>
                  {webDevice === "desktop" ? (
                    <div className="flex items-center gap-4 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span>Services</span>
                      <span>Case Studies</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        Get Quote
                      </span>
                    </div>
                  ) : (
                    <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                      Menu
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
                    {webFocus === "conversion"
                      ? "Built to Convert Visitors"
                      : webFocus === "speed"
                      ? "Edge Cached · React 19"
                      : "Google Structured Data Ready"}
                  </p>
                  <h3 className="text-lg sm:text-xl font-bold font-display text-zinc-950 dark:text-white leading-snug">
                    {cleanWebBrand}: Fast, authoritative web presence built to win enterprise trust.
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                    {webFocus === "conversion"
                      ? "Clear primary calls-to-action connect interested clients directly to your quote form or WhatsApp in under two clicks."
                      : webFocus === "speed"
                      ? "Clean Tailwind + Vite bundle sizing keeps First Contentful Paint under 0.8 seconds on mobile data."
                      : "Automatic sitemap, OpenGraph social share cards, and Organization schema markup built into every route."}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-zinc-200/70 dark:border-zinc-800 text-center">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-sm font-bold font-display tabular-nums text-zinc-950 dark:text-white">
                      98/100
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      Speed Score
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-sm font-bold font-display tabular-nums text-zinc-950 dark:text-white">
                      &lt;0.8s
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      Mobile Load
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-sm font-bold font-display tabular-nums text-zinc-950 dark:text-white">
                      100%
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      Code Ownership
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
