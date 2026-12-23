import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  ArrowLeft,
  Search,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Globe,
  Menu,
  MessageCircle,
  ArrowUpRight,
  Database,
  X,
  BookOpen,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Service } from "../types";
import ThemeToggle from "./ThemeToggle";
import Footer from "./Footer";
import ScrollProgressBar from "./ScrollProgressBar";
import ParallaxAmbientGlows from "./ParallaxAmbientGlows";
import {
  matchesEntityFilter,
  sanitizeHttpUrl,
  searchWikidataKnowledgeGraph,
} from "../../lib/knowledgePanelCore";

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

interface SearchResponse {
  query: string;
  filter: string;
  databaseUsed: "google_kg" | "wikidata";
  totalFound: number;
  hasVerifiedKgMatch: boolean;
  entities: KnowledgePanelEntity[];
  error?: string;
}

interface KnowledgePanelCheckerPageProps {
  onBackToHome: () => void;
  onSelectService: (service: Service) => void;
  onOpenQuoteForWikipedia: () => void;
  onOpenAboutUs?: () => void;
  onOpenPrivacyPolicy?: () => void;
  whatsappNumber: string;
  onOpenMenu?: () => void;
}

const FILTER_OPTIONS = [
  { id: "all", label: "All Entities" },
  { id: "person", label: "People" },
  { id: "organization", label: "Companies & Brands" },
  { id: "creative", label: "Media & Works" },
] as const;

const EXAMPLE_SEARCHES = [
  "Elon Musk",
  "OpenAI",
  "Iman Gadzhi",
  "Luke Belmar",
];

function safeExternalHref(raw?: string | null): string | null {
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

function safeAvatarSrc(raw?: string | null): string | null {
  if (!raw) return null;
  if (raw.startsWith("/api/knowledge-panel/image?")) {
    return raw;
  }
  return safeExternalHref(raw);
}

function EntityAvatar({
  name,
  imageUrl,
  size = "md",
}: {
  name: string;
  imageUrl: string | null;
  size?: "md" | "lg";
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeSrc = safeAvatarSrc(imageUrl);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  const dims = size === "lg" ? "w-16 h-16 rounded-2xl text-lg" : "w-12 h-12 rounded-xl text-sm";

  if (safeSrc && !imgFailed) {
    return (
      <img
        key={safeSrc}
        src={safeSrc}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${dims} object-cover object-top bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${dims} bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-display font-bold text-zinc-600 dark:text-zinc-300 shrink-0`}
      aria-hidden="true"
    >
      {initials || "KG"}
    </div>
  );
}

export default function KnowledgePanelCheckerPage({
  onBackToHome,
  onSelectService,
  onOpenQuoteForWikipedia,
  onOpenAboutUs,
  onOpenPrivacyPolicy,
  whatsappNumber,
  onOpenMenu,
}: KnowledgePanelCheckerPageProps) {
  const [query, setQuery] = useState("");
  const [entityType, setEntityType] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const cleanPhone = whatsappNumber.replace("+", "").replace(/\s/g, "");
  const getWhatsAppUrl = (customText: string) =>
    `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
      customText
    )}`;

  const runBrowserFallbackSearch = async (
    trimmed: string,
    filterVal: string
  ): Promise<SearchResponse> => {
    const rawEntities = await searchWikidataKnowledgeGraph(trimmed, 8, {
      browserCors: true,
    });

    const lowerQuery = trimmed.toLowerCase();
    const filtered = rawEntities
      .filter((item) => matchesEntityFilter(item.types, item.description, filterVal))
      .sort((a, b) => {
        const rank = (e: KnowledgePanelEntity) =>
          (e.hasKnowledgePanel ? 100 : 0) +
          (e.name.toLowerCase() === lowerQuery ? 40 : 0) +
          (e.imageUrl ? 25 : 0) +
          (e.wikipediaUrl ? 15 : 0);
        return rank(b) - rank(a);
      })
      .slice(0, 8);

    await Promise.all(
      filtered.map(async (item) => {
        if (!item.wikipediaUrl || (item.detailedDescription && item.imageUrl)) return;
        try {
          const titleSegment = item.wikipediaUrl.split("/wiki/")[1];
          if (!titleSegment) return;
          const summaryRes = await fetch(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${titleSegment}`,
            { headers: { Accept: "application/json" } }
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

    for (const item of filtered) {
      let strength = 0;
      if (item.hasKnowledgePanel && item.kgmid) strength += 48;
      if (item.description && item.description !== "Knowledge Graph Entity") strength += 14;
      if (item.imageUrl) strength += 10;
      if (item.wikipediaUrl) strength += 14;
      if (item.wikidataId) strength += 6;
      if (item.officialWebsite) strength += 4;
      if (Object.keys(item.socialHandles || {}).length > 0) strength += 2;
      if (item.name.toLowerCase() === lowerQuery) strength += 2;
      item.score = Math.min(100, Math.max(12, strength));
      item.scoreScale = "strength_100";
    }

    return {
      query: trimmed,
      filter: filterVal,
      databaseUsed: "wikidata",
      totalFound: filtered.length,
      hasVerifiedKgMatch: filtered.some((e) => e.hasKnowledgePanel),
      entities: filtered,
    };
  };

  const runSearch = async (searchTerm: string, filterVal: string) => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2) {
      setError("Please enter at least 2 characters to check.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        q: trimmed,
        type: filterVal,
        limit: "8",
      });
      const res = await fetch(`/api/knowledge-panel/search?${params.toString()}`);
      const contentType = (res.headers.get("content-type") || "").toLowerCase();

      // Static hosts without /api Functions often return HTML (200 index.html or 404/405)
      if (!contentType.includes("application/json")) {
        const fallbackData = await runBrowserFallbackSearch(trimmed, filterVal);
        setResult(fallbackData);
        setSelectedEntityId(fallbackData.entities[0]?.id ?? null);
        return;
      }

      const data: SearchResponse = await res.json();

      if (!res.ok) {
        if (res.status >= 500 || res.status === 404 || res.status === 405) {
          const fallbackData = await runBrowserFallbackSearch(trimmed, filterVal);
          setResult(fallbackData);
          setSelectedEntityId(fallbackData.entities[0]?.id ?? null);
          return;
        }
        setError(data.error || "Could not complete the search right now.");
        setResult(null);
        setSelectedEntityId(null);
      } else {
        setResult(data);
        setSelectedEntityId(data.entities[0]?.id ?? null);
      }
    } catch {
      try {
        const fallbackData = await runBrowserFallbackSearch(trimmed, filterVal);
        setResult(fallbackData);
        setSelectedEntityId(fallbackData.entities[0]?.id ?? null);
      } catch {
        setError("Network error while checking the entity database. Please try again.");
        setResult(null);
        setSelectedEntityId(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query, entityType);
  };

  const handleQuickExample = (term: string) => {
    setQuery(term);
    setEntityType("all");
    runSearch(term, "all");
  };

  const handleFilterChange = (nextFilter: string) => {
    setEntityType(nextFilter);
    if (query.trim().length >= 2 && result) {
      runSearch(query, nextFilter);
    }
  };

  const handleCopyKgmid = (kgmid: string) => {
    navigator.clipboard.writeText(kgmid);
    setCopiedId(kgmid);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const selectedEntity =
    result?.entities.find((e) => e.id === selectedEntityId) ||
    result?.entities[0] ||
    null;

  return (
    <div
      className="min-h-screen w-full max-w-full overflow-x-clip bg-[#f8f9fb] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 relative transition-colors duration-200"
      id="knowledge-panel-checker-page"
    >
      <ParallaxAmbientGlows variant="service" />

      {/* Sticky Sub-Header */}
      <header
        className="sticky top-0 z-50 bg-white/85 dark:bg-[#09090b]/85 backdrop-blur-md border-b border-zinc-200/90 dark:border-zinc-800/80 w-full"
        id="service-subnav"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 px-3 py-2 rounded-xl transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500 min-w-0">
              <span>/</span>
              <span>Tools</span>
              <span>/</span>
              <span className="text-zinc-900 dark:text-zinc-100 font-medium truncate">
                Google Knowledge Panel Checker
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />

            {onOpenMenu && (
              <button
                onClick={onOpenMenu}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu className="w-4 h-4" />
                <span>Menu</span>
              </button>
            )}
          </div>
        </div>

        <ScrollProgressBar />
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-20">
        {/* Hero Heading */}
        <div className="max-w-3xl mx-auto text-center mb-9">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-3">
            Free Tool &middot; Live Entity Lookup
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-zinc-950 dark:text-white tracking-tight leading-[1.1] mb-4">
            Check if you have a Google Knowledge Panel
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl mx-auto">
            Search any person, company, or brand to check live Knowledge Graph
            and Wikidata records for an official Google Machine ID (KGMID),
            Wikipedia page, and direct verification link.
          </p>
        </div>

        {/* Search Form Card */}
        <div className="max-w-3xl mx-auto bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-3xl p-4 sm:p-6 shadow-sm mb-10">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Enter a name, company, or brand (e.g. OpenAI)"
                  maxLength={120}
                  aria-label="Entity name to search"
                  className="w-full h-12 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl pl-11 pr-10 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="h-12 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm transition inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span>{loading ? "Checking..." : "Check Now"}</span>
              </button>
            </div>

            {/* Filters + Example Searches */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {FILTER_OPTIONS.map((opt) => {
                  const active = entityType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleFilterChange(opt.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                        active
                          ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950"
                          : "bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                <span>Try:</span>
                {EXAMPLE_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleQuickExample(term)}
                    className="text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 underline underline-offset-2 decoration-zinc-300 dark:decoration-zinc-700 cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 text-xs sm:text-sm text-rose-700 dark:text-rose-300 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-14" aria-busy="true">
            <div className="lg:col-span-7 space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 animate-pulse"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                    <div className="flex-1 space-y-2.5">
                      <div className="h-4 w-40 bg-zinc-200 dark:bg-zinc-800 rounded" />
                      <div className="h-3 w-64 bg-zinc-200/80 dark:bg-zinc-800/80 rounded" />
                      <div className="h-3 w-32 bg-zinc-200/60 dark:bg-zinc-800/60 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-5">
              <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 h-72 animate-pulse" />
            </div>
          </div>
        )}

        {/* Results Section */}
        {!loading && result && (
          <section className="mb-16" aria-live="polite">
            {/* Summary Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h2 className="text-lg sm:text-xl font-bold font-display text-zinc-950 dark:text-white">
                  {result.totalFound > 0
                    ? `${result.totalFound} matching ${
                        result.totalFound === 1 ? "entity" : "entities"
                      } for "${result.query}"`
                    : `No Knowledge Panel entity found for "${result.query}"`}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Source:{" "}
                    {result.databaseUsed === "google_kg"
                      ? "Google Knowledge Graph & Wikidata Live Database"
                      : "Wikidata & Wikipedia Entity Database"}
                  </span>
                </p>
              </div>

              {result.totalFound > 0 && (
                <div className="text-xs font-medium">
                  {result.hasVerifiedKgMatch ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Google Knowledge Graph ID detected</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>No Google KG ID linked yet</span>
                    </span>
                  )}
                </div>
              )}
            </div>

            {result.entities.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Entity List */}
                <div className="lg:col-span-7 space-y-3">
                  {result.entities.map((entity) => {
                    const isSelected = selectedEntity?.id === entity.id;
                    const panelHref =
                      safeExternalHref(entity.googleSearchUrl) ||
                      "https://www.google.com";
                    const wikiHref = safeExternalHref(entity.wikipediaUrl);
                    const scoreText =
                      entity.score !== null
                        ? entity.scoreScale === "kg_api"
                          ? entity.score.toLocaleString()
                          : `${entity.score}/100`
                        : null;
                    const scoreTone =
                      entity.score === null
                        ? "text-zinc-500 dark:text-zinc-400"
                        : entity.scoreScale === "kg_api" || entity.score >= 75
                        ? "text-emerald-700 dark:text-emerald-400"
                        : entity.score >= 50
                        ? "text-blue-700 dark:text-blue-400"
                        : "text-amber-700 dark:text-amber-400";

                    return (
                      <div
                        key={entity.id}
                        onClick={() => setSelectedEntityId(entity.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedEntityId(entity.id);
                          }
                        }}
                        className={`w-full text-left rounded-2xl p-4 sm:p-5 border transition cursor-pointer ${
                          isSelected
                            ? "bg-white dark:bg-[#111114] border-blue-500 ring-1 ring-blue-500/20 shadow-sm"
                            : "bg-white dark:bg-[#111114] border-zinc-200/90 dark:border-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-start gap-3.5 sm:gap-4">
                          <EntityAvatar
                            name={entity.name}
                            imageUrl={entity.imageUrl}
                          />

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h3 className="text-base font-semibold font-display text-zinc-950 dark:text-white truncate">
                                  {entity.name}
                                </h3>
                                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5 line-clamp-2">
                                  {entity.description}
                                  {entity.types[0] &&
                                    entity.types[0] !== "Entity" &&
                                    !entity.description
                                      .toLowerCase()
                                      .includes(entity.types[0].toLowerCase()) && (
                                      <span className="text-zinc-400 dark:text-zinc-500">
                                        {" "}
                                        &middot; {entity.types[0]}
                                      </span>
                                    )}
                                </p>
                              </div>

                              {/* Entity Score */}
                              {scoreText && (
                                <div className="text-right shrink-0 pl-2">
                                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-none mb-1">
                                    Score
                                  </div>
                                  <div
                                    className={`font-mono text-sm font-bold tabular-nums leading-none ${scoreTone}`}
                                  >
                                    {scoreText}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Card Footer: KGMID + Direct Visit Panel Button */}
                            <div className="mt-4 pt-3.5 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2.5">
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs min-w-0">
                                {entity.hasKnowledgePanel && entity.kgmid ? (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCopyKgmid(entity.kgmid!);
                                    }}
                                    title="Copy Google Machine ID"
                                    className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    <code className="font-mono text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded">
                                      {entity.kgmid}
                                    </code>
                                    {copiedId === entity.kgmid ? (
                                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    ) : (
                                      <Copy className="w-3 h-3 text-zinc-400 shrink-0" />
                                    )}
                                  </button>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                    <span>No Google KG ID</span>
                                  </span>
                                )}

                                {wikiHref && (
                                  <a
                                    href={wikiHref}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
                                  >
                                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                                    <span>Wikipedia</span>
                                  </a>
                                )}
                              </div>

                              {/* Direct Visit Panel Button right on the card */}
                              <a
                                href={panelHref}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition whitespace-nowrap shrink-0"
                              >
                                <span>
                                  {entity.kgmid ? "Visit Panel" : "Search Google"}
                                </span>
                                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right Column: Selected Entity Live Panel Inspector */}
                {selectedEntity && (
                  <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
                    <div className="bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-3xl p-5 sm:p-6 shadow-sm">
                      <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-zinc-200 dark:border-zinc-800">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Entity Details
                        </span>
                        {selectedEntity.hasKnowledgePanel ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Active KG Entity</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Wikidata Only</span>
                          </span>
                        )}
                      </div>

                      {/* Entity Header */}
                      <div className="flex items-start gap-4 mb-4">
                        <EntityAvatar
                          name={selectedEntity.name}
                          imageUrl={selectedEntity.imageUrl}
                          size="lg"
                        />
                        <div className="min-w-0">
                          <h3 className="text-xl font-bold font-display text-zinc-950 dark:text-white leading-tight">
                            {selectedEntity.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                            {selectedEntity.description}
                          </p>
                        </div>
                      </div>

                      {/* Wikipedia / KG Extract */}
                      {selectedEntity.detailedDescription && (
                        <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed mb-5 line-clamp-5">
                          {selectedEntity.detailedDescription}
                        </p>
                      )}

                      {/* Structured Entity Identifiers */}
                      <div className="bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-3.5 space-y-2.5 text-xs mb-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-zinc-500 dark:text-zinc-400">
                            Google Machine ID (KGMID)
                          </span>
                          {selectedEntity.kgmid ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyKgmid(selectedEntity.kgmid!)
                              }
                              className="inline-flex items-center gap-1.5 font-mono font-semibold text-zinc-950 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                              title="Copy KGMID"
                            >
                              <span>{selectedEntity.kgmid}</span>
                              {copiedId === selectedEntity.kgmid ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-zinc-400" />
                              )}
                            </button>
                          ) : (
                            <span className="text-zinc-400">Not assigned</span>
                          )}
                        </div>

                        {selectedEntity.wikidataId && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-zinc-500 dark:text-zinc-400">
                              Wikidata Record
                            </span>
                            <a
                              href={`https://www.wikidata.org/wiki/${encodeURIComponent(
                                selectedEntity.wikidataId
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              <span>{selectedEntity.wikidataId}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}

                        {selectedEntity.score !== null && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-zinc-500 dark:text-zinc-400">
                              {selectedEntity.scoreScale === "kg_api"
                                ? "Google KG Score"
                                : "Entity Strength Score"}
                            </span>
                            <span className="font-mono font-semibold text-zinc-950 dark:text-white tabular-nums">
                              {selectedEntity.scoreScale === "kg_api"
                                ? selectedEntity.score.toLocaleString()
                                : `${selectedEntity.score} / 100`}
                            </span>
                          </div>
                        )}

                        {selectedEntity.officialWebsite &&
                          safeExternalHref(selectedEntity.officialWebsite) && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-zinc-500 dark:text-zinc-400">
                                Official Website
                              </span>
                              <a
                                href={
                                  safeExternalHref(
                                    selectedEntity.officialWebsite
                                  )!
                                }
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline truncate max-w-[190px]"
                              >
                                <Globe className="w-3 h-3 shrink-0" />
                                <span className="truncate">
                                  {selectedEntity.officialWebsite.replace(
                                    /^https?:\/\/(www\.)?/,
                                    ""
                                  )}
                                </span>
                              </a>
                            </div>
                          )}

                        {selectedEntity.wikipediaUrl &&
                          safeExternalHref(selectedEntity.wikipediaUrl) && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-zinc-500 dark:text-zinc-400">
                                Wikipedia Article
                              </span>
                              <a
                                href={
                                  safeExternalHref(selectedEntity.wikipediaUrl)!
                                }
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                              >
                                <span>Open Article</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          )}
                      </div>

                      {/* Primary Action: Open Live on Google */}
                      <a
                        href={
                          safeExternalHref(selectedEntity.googleSearchUrl) ||
                          "https://www.google.com"
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm py-3 px-4 rounded-xl inline-flex items-center justify-center gap-2 transition"
                      >
                        <span>
                          {selectedEntity.kgmid
                            ? "Open Live Knowledge Panel on Google"
                            : "Verify on Google Search"}
                        </span>
                        <ExternalLink className="w-4 h-4 shrink-0" />
                      </a>
                    </div>

                    {/* Agency Help Card */}
                    <div className="bg-zinc-950 dark:bg-[#111114] border border-zinc-800 rounded-2xl p-5 text-white">
                      <h4 className="text-sm font-semibold font-display mb-1">
                        Need to claim, fix, or build a Knowledge Panel?
                      </h4>
                      <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                        We help founders, public figures, and companies build
                        the press coverage, Wikidata structure, and Wikipedia
                        articles needed to earn and protect their Google panel.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          onClick={onOpenQuoteForWikipedia}
                          className="flex-1 bg-white hover:bg-zinc-100 text-zinc-950 font-medium text-xs py-2.5 px-3.5 rounded-xl transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Request Quote</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={getWhatsAppUrl(
                            `Hello Notorious Digital Media, I just checked "${selectedEntity.name}" on your Knowledge Panel Checker tool and would like help building or updating our Google Knowledge Panel.`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs py-2.5 px-3.5 rounded-xl transition inline-flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Chat on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Empty Result Card */
              <div className="bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-3xl p-6 sm:p-10 max-w-3xl mx-auto text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                </div>

                <h3 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white mb-2">
                  No Google Knowledge Panel found yet
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed mb-7">
                  We didn&apos;t find a matching entity in the Knowledge Graph
                  database for{" "}
                  <strong className="text-zinc-950 dark:text-white">
                    &ldquo;{result.query}&rdquo;
                  </strong>
                  . That usually means Google hasn&apos;t linked enough
                  independent references to recognize your name or brand as a
                  verified entity yet.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left mb-8">
                  <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4">
                    <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                      01
                    </span>
                    <h4 className="text-sm font-semibold text-zinc-950 dark:text-white mt-1">
                      Trusted Press
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                      Publish independent articles in recognized business and
                      news outlets.
                    </p>
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4">
                    <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                      02
                    </span>
                    <h4 className="text-sm font-semibold text-zinc-950 dark:text-white mt-1">
                      Wikipedia &amp; Wikidata
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                      Establish clean, neutral entity entries that Google&apos;s
                      graph trusts.
                    </p>
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4">
                    <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                      03
                    </span>
                    <h4 className="text-sm font-semibold text-zinc-950 dark:text-white mt-1">
                      Consistent Profiles
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                      Align your website schema, bio, and official social links.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={onOpenQuoteForWikipedia}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-6 py-3 rounded-xl transition cursor-pointer"
                  >
                    Build Your Knowledge Panel
                  </button>
                  <a
                    href={getWhatsAppUrl(
                      `Hello Notorious Digital Media, I searched "${result.query}" on your Knowledge Panel Checker and it doesn't have a Google Knowledge Panel yet. Can you help us build one?`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-medium text-sm px-6 py-3 rounded-xl inline-flex items-center justify-center gap-2 transition"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Ask Our Team on WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </section>
        )}

        {/* How It Works Guide */}
        <section className="pt-4">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
              Understanding Google Knowledge Graph records
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold font-display text-zinc-950 dark:text-white mb-2">
                What is a KGMID?
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Every verified person or brand in Google&apos;s Knowledge Graph
                receives a unique Machine ID starting with{" "}
                <code className="font-mono text-xs">/m/</code> or{" "}
                <code className="font-mono text-xs">/g/</code>. That ID is what
                powers the info box on Google Search.
              </p>
            </div>

            <div className="bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold font-display text-zinc-950 dark:text-white mb-2">
                Why Wikipedia &amp; Wikidata matter
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Google pulls core facts, biographies, official websites, and
                portraits from Wikipedia, Wikidata, and respected news sites to
                confirm an entity is genuine.
              </p>
            </div>

            <div className="bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold font-display text-zinc-950 dark:text-white mb-2">
                Claiming &amp; protecting your panel
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Once your panel is active, claiming it lets you suggest image
                updates, correct outdated descriptions, and keep your brand
                information accurate on Google.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer
        whatsappNumber={whatsappNumber}
        onSelectService={onSelectService}
        onOpenAboutUs={onOpenAboutUs}
        onNavigateHome={onBackToHome}
        onOpenPrivacyPolicy={onOpenPrivacyPolicy}
      />
    </div>
  );
}
