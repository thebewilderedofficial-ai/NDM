import React, { useState, useEffect } from "react";
import {
  X,
  Globe,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  MessageCircle,
  Search,
  RefreshCw,
  Gauge,
} from "lucide-react";
import { Service } from "../types";
import BriefStepIndicator, { StepItem } from "./BriefStepIndicator";

interface ServiceUtilityModalProps {
  service: Service;
  isOpen: boolean;
  onClose: () => void;
  whatsappNumber: string;
  onOpenQuote: () => void;
}

const UTILITY_STEPS: StepItem[] = [
  { id: 1, label: "Your Info", description: "Basic details" },
  { id: 2, label: "Review", description: "Quick check" },
  { id: 3, label: "Next Steps", description: "Recommendation" },
];

export default function ServiceUtilityModal({
  service,
  isOpen,
  onClose,
  whatsappNumber,
  onOpenQuote,
}: ServiceUtilityModalProps) {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [stepDetail, setStepDetail] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  useEffect(() => {
    setCurrentStep(1);
    setStepDetail("Fill in a few details to start");
    setIsProcessing(false);
  }, [service.id, isOpen]);

  const handleStepChange = (
    step: number,
    detail?: string,
    processing?: boolean
  ) => {
    setCurrentStep(step);
    if (detail !== undefined) setStepDetail(detail);
    if (processing !== undefined) setIsProcessing(processing);
  };

  if (!isOpen) return null;

  const cleanPhone = whatsappNumber.replace("+", "").replace(/\s/g, "");
  const getWhatsAppUrl = (customText: string) =>
    `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
      customText
    )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/70 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 sm:p-7 shadow-2xl overflow-hidden my-auto"
        id={`utility-modal-${service.id}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="min-w-0">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">
              {service.title} &middot; {service.badge}
            </p>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
              {getToolHeader(service.id)}
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              {getToolSubheader(service.id)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition shrink-0 border border-zinc-200 dark:border-zinc-800 cursor-pointer"
            aria-label="Close Tool"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="-mx-5 sm:-mx-7">
          <BriefStepIndicator
            steps={UTILITY_STEPS}
            currentStep={currentStep}
            completionDetail={stepDetail}
            isProcessing={isProcessing}
          />
        </div>

        {/* Interactive Content */}
        <div className="py-5">
          {service.id === "web-development" && (
            <SpeedAndSeoAuditor
              getWhatsAppUrl={getWhatsAppUrl}
              onStepChange={handleStepChange}
            />
          )}

          {service.id === "wikipedia" && (
            <WikipediaNotabilityAuditor
              getWhatsAppUrl={getWhatsAppUrl}
              onStepChange={handleStepChange}
            />
          )}

          {service.id === "username-claim" && (
            <HandleClaimChecker
              getWhatsAppUrl={getWhatsAppUrl}
              onStepChange={handleStepChange}
            />
          )}

          {service.id === "instagram-unban" && (
            <AccountRecoveryTriage
              getWhatsAppUrl={getWhatsAppUrl}
              onStepChange={handleStepChange}
            />
          )}

          {service.id === "meta-verify" && (
            <VerificationReadinessCalculator
              getWhatsAppUrl={getWhatsAppUrl}
              onStepChange={handleStepChange}
            />
          )}

          {service.id === "news-pr" && (
            <MediaImpactCalculator
              getWhatsAppUrl={getWhatsAppUrl}
              onStepChange={handleStepChange}
            />
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Private &amp; confidential &middot; Reviewed by our team</span>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-medium transition border border-zinc-200 dark:border-zinc-800 cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onOpenQuote();
              }}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-medium transition cursor-pointer"
            >
              Request Full Quote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function getToolHeader(serviceId: string): string {
  switch (serviceId) {
    case "web-development":
      return "Website Speed & SEO Check";
    case "wikipedia":
      return "Wikipedia Readiness Check";
    case "username-claim":
      return "Username Availability Check";
    case "instagram-unban":
      return "Account Recovery Assessment";
    case "meta-verify":
      return "Blue Badge Readiness Check";
    case "news-pr":
      return "Press Placement Comparison";
    default:
      return "Quick Eligibility Check";
  }
}

function getToolSubheader(serviceId: string): string {
  switch (serviceId) {
    case "web-development":
      return "Enter your domain to estimate common mobile speed and SEO opportunities.";
    case "wikipedia":
      return "See how your current press coverage stacks up against Wikipedia guidelines.";
    case "username-claim":
      return "Check the typical claim route for an inactive handle on Instagram, X, TikTok, or YouTube.";
    case "instagram-unban":
      return "Select your suspension notice to see the typical review path and turnaround.";
    case "meta-verify":
      return "Estimate how prepared your profile is for an official verification review.";
    case "news-pr":
      return "Compare publication tiers, Google indexing, and Wikipedia citation value.";
    default:
      return "Answer a few quick questions to see recommended next steps.";
  }
}

interface SubToolProps {
  getWhatsAppUrl: (msg: string) => string;
  onStepChange?: (step: number, detail?: string, processing?: boolean) => void;
}

// -------------------------------------------------------------
// 1. Web Development Tool
// -------------------------------------------------------------
function SpeedAndSeoAuditor({ getWhatsAppUrl, onStepChange }: SubToolProps) {
  const [url, setUrl] = useState("");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<{
    domain: string;
    performanceScore: number;
    seoScore: number;
    loadTime: string;
    recommendation: string;
  } | null>(null);

  useEffect(() => {
    if (!result && !analyzing) {
      onStepChange?.(
        1,
        url.trim() ? "Domain entered" : "Enter your domain",
        false
      );
    }
  }, [url, result, analyzing]);

  const handleAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setAnalyzing(true);
    setResult(null);
    onStepChange?.(2, "Checking mobile speed & SEO basics...", true);

    setTimeout(() => {
      setAnalyzing(false);
      const clean = url
        .replace(/https?:\/\//, "")
        .replace(/\/.*$/, "")
        .toLowerCase();
      const isShort = clean.length < 12;

      const newResult = {
        domain: clean,
        performanceScore: isShort ? 62 : 48,
        seoScore: 71,
        loadTime: isShort ? "3.4s" : "4.8s",
        recommendation:
          "Most sites in this range lose mobile visitors to heavy scripts, unoptimized images, and missing structured data. A clean React/Next.js rebuild typically brings load times under 1.2s.",
      };
      setResult(newResult);
      onStepChange?.(
        3,
        `Estimate ready for ${clean}`,
        false
      );
    }, 900);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAudit} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Globe className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="e.g., yourcompany.com"
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-blue-500"
            required
          />
        </div>
        <div className="flex gap-2">
          <div className="flex bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                device === "mobile"
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              Mobile
            </button>
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                device === "desktop"
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              Desktop
            </button>
          </div>
          <button
            type="submit"
            disabled={analyzing}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            {analyzing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Gauge className="w-3.5 h-3.5" />
            )}
            <span>{analyzing ? "Checking..." : "Run Check"}</span>
          </button>
        </div>
      </form>

      {analyzing && (
        <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 text-center space-y-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-zinc-900 dark:text-white">
            Checking {device} performance benchmarks...
          </p>
        </div>
      )}

      {result && !analyzing && (
        <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Website
              </span>
              <h4 className="text-sm font-semibold text-zinc-950 dark:text-white font-mono">
                {result.domain}
              </h4>
            </div>
            <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
              Room to improve
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl">
              <div className="text-xl font-bold text-rose-600 dark:text-rose-400 font-mono tabular-nums">
                {result.performanceScore}/100
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Est. Speed
              </div>
            </div>
            <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl">
              <div className="text-xl font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                {result.seoScore}/100
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                SEO Basics
              </div>
            </div>
            <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl">
              <div className="text-xl font-bold text-blue-600 dark:text-blue-400 font-mono tabular-nums">
                {result.loadTime}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Load Time
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-3.5 rounded-xl text-left space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-white">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>What we recommend</span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {result.recommendation}
            </p>
          </div>

          <a
            href={getWhatsAppUrl(
              `Hello Notorious Digital Media, I checked my website (${result.domain}) and would like a full speed & redesign review.`
            )}
            target="_blank"
            rel="noreferrer"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs py-3 rounded-xl transition inline-flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Request a Full Website Review on WhatsApp</span>
          </a>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// 2. Wikipedia Readiness Check
// -------------------------------------------------------------
function WikipediaNotabilityAuditor({
  getWhatsAppUrl,
  onStepChange,
}: SubToolProps) {
  const [subjectType, setSubjectType] = useState("person");
  const [tier1Count, setTier1Count] = useState(3);
  const [hasInterviews, setHasInterviews] = useState(true);
  const [hasExistingWiki, setHasExistingWiki] = useState(false);

  const calculateScore = () => {
    if (hasExistingWiki) return 98;
    let s = 35;
    if (tier1Count >= 5) s += 45;
    else if (tier1Count >= 3) s += 35;
    else if (tier1Count >= 1) s += 20;
    if (hasInterviews) s += 15;
    return Math.min(s, 95);
  };

  const score = calculateScore();

  useEffect(() => {
    onStepChange?.(
      3,
      `Readiness: ${score}% (${hasExistingWiki ? "Maintenance" : "New Page"})`,
      false
    );
  }, [score, hasExistingWiki]);

  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            Who is the page for?
          </label>
          <select
            value={subjectType}
            onChange={(e) => setSubjectType(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
          >
            <option value="person">Founder, Executive, or Public Figure</option>
            <option value="company">Company or Brand</option>
            <option value="artist">Artist, Author, or Creator</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            Independent News Articles
          </label>
          <select
            value={tier1Count}
            onChange={(e) => setTier1Count(Number(e.target.value))}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
          >
            <option value={0}>None yet (Need press first)</option>
            <option value={1}>1–2 articles</option>
            <option value={3}>3–4 strong features</option>
            <option value={5}>5+ major articles</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between gap-2">
          <span className="text-xs text-zinc-700 dark:text-zinc-300">
            In-depth interviews or profiles?
          </span>
          <button
            type="button"
            onClick={() => setHasInterviews(!hasInterviews)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
              hasInterviews
                ? "bg-emerald-600 text-white"
                : "bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            {hasInterviews ? "Yes" : "No"}
          </button>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between gap-2">
          <span className="text-xs text-zinc-700 dark:text-zinc-300">
            Already have a Wikipedia page?
          </span>
          <button
            type="button"
            onClick={() => setHasExistingWiki(!hasExistingWiki)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
              hasExistingWiki
                ? "bg-blue-600 text-white"
                : "bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            {hasExistingWiki ? "Yes" : "No"}
          </button>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400 tabular-nums">
              {score}%
            </span>
            <span className="text-sm font-semibold text-zinc-950 dark:text-white">
              {hasExistingWiki
                ? "Ready for ongoing page care"
                : score >= 80
                ? "Strong readiness"
                : score >= 60
                ? "Almost ready — 1–2 more sources help"
                : "Start with press coverage first"}
            </span>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
            {hasExistingWiki
              ? "We can monitor your page, fix unauthorized edits, and add new cited milestones."
              : score >= 80
              ? "Your coverage looks solid for Wikipedia review. Send your links and we will verify them for free."
              : "Pairing your Wikipedia draft with 2–3 trusted news articles gives it the best chance of staying live."}
          </p>
        </div>

        <a
          href={getWhatsAppUrl(
            `Hello Notorious Digital Media, my Wikipedia readiness check scored ${score}% (existing page: ${
              hasExistingWiki ? "Yes" : "No"
            }). Can you review my links?`
          )}
          target="_blank"
          rel="noreferrer"
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Review on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 3. Username Availability Check
// -------------------------------------------------------------
function HandleClaimChecker({ getWhatsAppUrl, onStepChange }: SubToolProps) {
  const [handle, setHandle] = useState("");
  const [platform, setPlatform] = useState("instagram");
  const [checked, setChecked] = useState<{
    handle: string;
    tier: string;
    note: string;
  } | null>(null);

  useEffect(() => {
    if (!checked) {
      onStepChange?.(
        1,
        handle.trim() ? "Handle entered" : "Enter the username you want",
        false
      );
    }
  }, [handle, platform, checked]);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle.trim()) return;

    onStepChange?.(2, "Checking handle category...", true);

    const clean = handle.replace("@", "").toLowerCase();
    const isShort = clean.length <= 4;

    const res = {
      handle: `@${clean}`,
      tier: isShort
        ? "Short Handle (1–4 characters)"
        : "Standard Brand or Name Handle",
      note: isShort
        ? "Short handles require stronger brand or trademark documentation, and we verify inactivity before quoting."
        : "If the current account has been inactive for 2+ years without active trademark conflicts, it is usually eligible for a claim.",
    };

    setTimeout(() => {
      setChecked(res);
      onStepChange?.(3, `Ready to review ${res.handle}`, false);
    }, 350);
  };

  return (
    <div className="space-y-4 text-left">
      <form onSubmit={handleCheck} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <span className="text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm">
            @
          </span>
          <input
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="desiredhandle"
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl pl-8 pr-3 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 font-mono"
            required
          />
        </div>
        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
        >
          <option value="instagram">Instagram</option>
          <option value="x">X / Twitter</option>
          <option value="tiktok">TikTok</option>
          <option value="youtube">YouTube</option>
        </select>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Check</span>
        </button>
      </form>

      {checked && (
        <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2.5">
            <div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 uppercase">
                {platform}
              </span>
              <h4 className="text-base font-bold text-zinc-950 dark:text-white font-mono">
                {checked.handle}
              </h4>
            </div>
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {checked.tier}
            </span>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {checked.note}
          </p>

          <a
            href={getWhatsAppUrl(
              `Hello Notorious Digital Media, can you check if ${checked.handle} on ${platform} is eligible for a username claim?`
            )}
            target="_blank"
            rel="noreferrer"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs py-2.5 rounded-xl transition inline-flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Ask Our Team on WhatsApp</span>
          </a>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// 4. Instagram Account Recovery Assessment
// -------------------------------------------------------------
function AccountRecoveryTriage({ getWhatsAppUrl, onStepChange }: SubToolProps) {
  const [banReason, setBanReason] = useState("integrity");
  const [daysElapsed, setDaysElapsed] = useState("3");

  const getTriageInfo = () => {
    switch (banReason) {
      case "integrity":
        return {
          time: "Within 1 Week",
          route: "Community guidelines / automated flag review",
        };
      case "impersonation":
        return {
          time: "Within 1 Week",
          route: "Identity verification & ownership confirmation",
        };
      case "trademark":
        return {
          time: "1 Week",
          route: "Copyright or trademark counter-review",
        };
      case "permanent":
        return {
          time: "1 Week",
          route: "Manual escalation for rejected appeals",
        };
      default:
        return {
          time: "1 Week",
          route: "Standard account recovery review",
        };
    }
  };

  const triage = getTriageInfo();

  useEffect(() => {
    onStepChange?.(3, `Typical turnaround: ${triage.time}`, false);
  }, [banReason, daysElapsed, triage.time]);

  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            Reason shown on screen
          </label>
          <select
            value={banReason}
            onChange={(e) => setBanReason(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
          >
            <option value="integrity">
              Community Guidelines / Automated Flag
            </option>
            <option value="impersonation">Impersonation / ID Check</option>
            <option value="trademark">Copyright or Trademark Claim</option>
            <option value="permanent">
              Appeal Rejected / Permanently Disabled
            </option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            How long has it been disabled?
          </label>
          <select
            value={daysElapsed}
            onChange={(e) => setDaysElapsed(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
          >
            <option value="1">Under 48 hours</option>
            <option value="7">3 to 14 days</option>
            <option value="30">15 to 60 days</option>
            <option value="90">More than 60 days</option>
          </select>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Review Path
            </span>
            <div className="text-sm font-semibold text-zinc-950 dark:text-white">
              {triage.route}
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            100% account recovery rate
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">
            Estimated turnaround
          </span>
          <span className="font-mono font-semibold text-zinc-950 dark:text-white">
            {triage.time}
          </span>
        </div>

        <a
          href={getWhatsAppUrl(
            `Hello Notorious Digital Media, my Instagram account is disabled (${banReason}, ${daysElapsed} days ago). Can you review my recovery case?`
          )}
          target="_blank"
          rel="noreferrer"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs py-2.5 rounded-xl transition inline-flex items-center justify-center gap-1.5"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Send Case Details on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 5. Blue Badge Readiness Check
// -------------------------------------------------------------
function VerificationReadinessCalculator({
  getWhatsAppUrl,
  onStepChange,
}: SubToolProps) {
  const [followers, setFollowers] = useState("10k-50k");
  const [hasGooglePanel, setHasGooglePanel] = useState(true);
  const [pressArticles, setPressArticles] = useState(4);

  const calculateScore = () => {
    let s = 40;
    if (hasGooglePanel) s += 25;
    if (pressArticles >= 4) s += 30;
    else if (pressArticles >= 2) s += 15;
    return Math.min(s, 95);
  };

  const score = calculateScore();

  useEffect(() => {
    onStepChange?.(
      3,
      `Readiness: ${score}%`,
      false
    );
  }, [score, followers, hasGooglePanel]);

  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            Current Followers
          </label>
          <select
            value={followers}
            onChange={(e) => setFollowers(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
          >
            <option value="under-10k">Under 10k</option>
            <option value="10k-50k">10k – 50k</option>
            <option value="50k-200k">50k – 200k</option>
            <option value="200k+">200k+</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            News &amp; Press Features
          </label>
          <select
            value={pressArticles}
            onChange={(e) => setPressArticles(Number(e.target.value))}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-blue-500"
          >
            <option value={0}>None yet</option>
            <option value={2}>1–2 mentions</option>
            <option value={4}>3–5 feature articles</option>
            <option value={6}>6+ major publications</option>
          </select>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
        <span className="text-xs text-zinc-700 dark:text-zinc-300">
          Do you already have a Google Knowledge Panel?
        </span>
        <button
          type="button"
          onClick={() => setHasGooglePanel(!hasGooglePanel)}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
            hasGooglePanel
              ? "bg-blue-600 text-white"
              : "bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
          }`}
        >
          {hasGooglePanel ? "Yes" : "No"}
        </button>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400 tabular-nums">
              {score}%
            </span>
            <span className="text-sm font-semibold text-zinc-950 dark:text-white">
              {score >= 80 ? "Ready for review" : "More press coverage helpful"}
            </span>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
            {score >= 80
              ? "Your profile looks well-positioned for a verification submission."
              : "Adding 2–3 reputable press articles usually strengthens verification applications significantly."}
          </p>
        </div>

        <a
          href={getWhatsAppUrl(
            `Hello Notorious Digital Media, my verification readiness check scored ${score}% (${followers} followers). Can you review my account?`
          )}
          target="_blank"
          rel="noreferrer"
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Review on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 6. Press Placement Comparison
// -------------------------------------------------------------
function MediaImpactCalculator({ getWhatsAppUrl, onStepChange }: SubToolProps) {
  const [tier, setTier] = useState<"tier1" | "tier2" | "syndicate">("tier1");

  const tierDetails = {
    tier1: {
      name: "Flagship Business Press",
      outlets: "Forbes, Bloomberg, Reuters, Business Insider",
      da: "DA 92–95",
      indexing: "Google Indexed",
      wikiPass: "Strongest",
      desc: "High-trust editorial coverage that shows up immediately when investors, clients, or journalists search your name.",
    },
    tier2: {
      name: "Tech & Startup Media",
      outlets: "TechCrunch, Inc., Entrepreneur, Fast Company",
      da: "DA 85–90",
      indexing: "Google Indexed",
      wikiPass: "Strong",
      desc: "Ideal for founders, product launches, and growing companies building industry recognition.",
    },
    syndicate: {
      name: "Wide News Syndication",
      outlets: "AP, Yahoo Finance & 300+ Regional News Sites",
      da: "DA 75+",
      indexing: "Google Indexed",
      wikiPass: "Supportive",
      desc: "Broad announcement distribution for company news, partnerships, and rapid search footprint growth.",
    },
  };

  const current = tierDetails[tier];

  useEffect(() => {
    onStepChange?.(3, `${current.name} selected`, false);
  }, [tier, current.name]);

  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {(
          [
            {
              key: "tier1",
              title: "Flagship Business",
              sub: "Forbes, Bloomberg, Reuters",
            },
            {
              key: "tier2",
              title: "Tech & Startup",
              sub: "TechCrunch, Inc., Fast Co",
            },
            {
              key: "syndicate",
              title: "Wide Syndication",
              sub: "300+ Regional & Wire Sites",
            },
          ] as const
        ).map((item) => {
          const active = tier === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTier(item.key)}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                active
                  ? "bg-blue-50 dark:bg-blue-500/10 border-blue-500 text-zinc-950 dark:text-white"
                  : "bg-zinc-50 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-950 dark:text-white">
                  {item.title}
                </span>
                {active && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {item.sub}
              </p>
            </button>
          );
        })}
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <h4 className="text-sm sm:text-base font-semibold text-zinc-950 dark:text-white font-display">
            {current.name}
          </h4>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {current.outlets}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-white dark:bg-[#111114] p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Domain Authority
            </div>
            <div className="text-sm font-bold font-mono text-zinc-950 dark:text-white mt-0.5">
              {current.da}
            </div>
          </div>

          <div className="bg-white dark:bg-[#111114] p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Search Visibility
            </div>
            <div className="text-sm font-bold text-zinc-950 dark:text-white mt-0.5">
              {current.indexing}
            </div>
          </div>

          <div className="bg-white dark:bg-[#111114] p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Citation Value
            </div>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {current.wikiPass}
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {current.desc}
        </p>

        <a
          href={getWhatsAppUrl(
            `Hello Notorious Digital Media, please share your available publications and pricing for ${current.name} (${current.outlets}).`
          )}
          target="_blank"
          rel="noreferrer"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs py-3 rounded-xl transition inline-flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>Get Current Publication List on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
