import React, { useState } from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Globe,
  Award,
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import personaFounderImg from "../assets/images/persona_founder_1797262877361.jpg";
import personaExecutiveImg from "../assets/images/persona_executive_1797262877817.jpg";
import personaCreatorImg from "../assets/images/persona_creator_1797262877523.jpg";

interface PersonaConfig {
  id: string;
  name: string;
  shortLabel: string;
  role: string;
  industry: string;
  born: string;
  education: string;
  organizations: string;
  knownFor: string;
  books: string;
  image: string;
  initials: string;
  snippet: string;
}

const PERSONAS: PersonaConfig[] = [
  {
    id: "founder",
    name: "Alexander Wright",
    shortLabel: "Tech Founder",
    role: "Founder & Venture Investor",
    industry: "Enterprise Software, Venture Capital",
    born: "San Francisco, California",
    education: "Stanford University (B.S., Computer Science)",
    organizations: "Athena Ventures, Wright Systems",
    knownFor: "Enterprise software leadership, early-stage investing",
    books: "Building Durable Companies (2024)",
    image: personaFounderImg,
    initials: "AW",
    snippet:
      "Alexander Wright is an American founder and venture investor recognized for building enterprise software companies and advising early-stage technology teams.",
  },
  {
    id: "executive",
    name: "Dr. Elena Rostova",
    shortLabel: "Board Advisor",
    role: "Strategy Advisor & Board Member",
    industry: "Financial Services, Corporate Advisory",
    born: "Geneva, Switzerland",
    education: "London School of Economics (Ph.D., Economics)",
    organizations: "Horizon Capital Partners, Meridian Group",
    knownFor: "Cross-border market strategy and institutional governance",
    books: "Modern Capital Markets (2023)",
    image: personaExecutiveImg,
    initials: "ER",
    snippet:
      "Dr. Elena Rostova is an economist and board advisor who counsels international investment firms and private companies on growth strategy.",
  },
  {
    id: "creator",
    name: "Kaelen Vance",
    shortLabel: "Media Producer",
    role: "Documentary Producer & Author",
    industry: "Digital Media, Publishing",
    born: "Austin, Texas",
    education: "New York University (Tisch School of the Arts)",
    organizations: "Vance Studio",
    knownFor: "Independent documentary series and keynote speaking",
    books: "Stories That Last (2023)",
    image: personaCreatorImg,
    initials: "KV",
    snippet:
      "Kaelen Vance is an independent producer, author, and speaker whose work has been featured across leading business and culture publications.",
  },
];

interface CredibilityKnowledgeGraphVisualizerProps {
  onOpenConsultation?: () => void;
  onOpenKnowledgePanelTool?: () => void;
  whatsappNumber?: string;
}

export default function CredibilityKnowledgeGraphVisualizer({
  onOpenConsultation,
  onOpenKnowledgePanelTool,
  whatsappNumber = "+919103908189",
}: CredibilityKnowledgeGraphVisualizerProps) {
  const [hasKnowledgePanel, setHasKnowledgePanel] = useState<boolean>(true);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>("founder");
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const currentPersona =
    PERSONAS.find((p) => p.id === selectedPersonaId) || PERSONAS[0];

  const cleanPhone = whatsappNumber.replace("+", "").replace(/\s/g, "");

  const handleConsultationClick = () => {
    if (onOpenConsultation) {
      onOpenConsultation();
    } else {
      const message = encodeURIComponent(
        `Hi Notorious Digital Media, I'd like to discuss setting up a Wikipedia page and Google Knowledge Panel.`
      );
      window.location.href = `https://wa.me/${cleanPhone}?text=${message}`;
    }
  };

  return (
    <section
      className="py-14 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-900 bg-zinc-50/70 dark:bg-zinc-950"
      id="credibility-visualizer"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-7 sm:mb-8">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1.5">
            Google Search Preview
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight mb-2.5">
            See what clients find when they search your name
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Toggle between a verified search presence and an unverified one. A Wikipedia page and strong press coverage turn page one of Google into proof of your work.
          </p>
        </div>

        {/* Controls Stack: Panel Toggle Above Persona Switcher */}
        <div className="flex flex-col items-center gap-2.5 mb-4">
          {/* With / Without Toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setHasKnowledgePanel(false)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                !hasKnowledgePanel
                  ? "bg-white dark:bg-zinc-800 text-rose-600 dark:text-rose-400 shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Without Panel</span>
            </button>

            <button
              type="button"
              onClick={() => setHasKnowledgePanel(true)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                hasKnowledgePanel
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
              <span>With Knowledge Panel</span>
            </button>
          </div>

          {/* Example Profile Switcher */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPersonaId(p.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  selectedPersonaId === p.id
                    ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-[0_0_16px_rgba(37,99,235,0.48)] ring-1 ring-blue-400/50"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                {p.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Compact Simulated Google Search Frame */}
        <div
          id="google-serp-simulator-frame"
          className="rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm mb-5"
        >
          {/* Browser Chrome Bar */}
          <div className="px-4 py-2 bg-zinc-50 dark:bg-zinc-900/90 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <span className="ml-1.5 text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                google.com/search?q={encodeURIComponent(currentPersona.name)}
              </span>
            </div>

            <span
              className={`text-[11px] font-medium whitespace-nowrap shrink-0 ${
                hasKnowledgePanel
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {hasKnowledgePanel ? "Verified result" : "Unverified result"}
            </span>
          </div>

          {/* Search Input Strip */}
          <div className="px-4 sm:px-5 pt-3.5 pb-2 border-b border-zinc-200/80 dark:border-zinc-800/80">
            <div className="flex items-center gap-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full px-3.5 py-1.5 max-w-md">
              <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                {currentPersona.name}
              </span>
            </div>

            <div className="flex items-center gap-4 text-[11px] text-zinc-500 dark:text-zinc-400 mt-2.5">
              <span className="text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 pb-1.5 font-medium">
                All
              </span>
              <span className="pb-1.5">News</span>
              <span className="pb-1.5">Images</span>
              <span className="pb-1.5">Videos</span>
              <span className="ml-auto hidden sm:inline pb-1.5 text-zinc-400 dark:text-zinc-500 tabular-nums">
                About 1,840,000 results
              </span>
            </div>
          </div>

          {/* Search Body */}
          <div className="p-4 sm:p-5">
            {hasKnowledgePanel ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Knowledge Panel Card */}
                <div className="lg:col-span-5 order-1 lg:order-2">
                  <div className="rounded-xl bg-zinc-50/70 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 p-4">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-base sm:text-lg font-bold font-display text-zinc-950 dark:text-white tracking-tight truncate">
                            {currentPersona.name}
                          </h3>
                          <BadgeCheck
                            className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                            aria-label="Verified Knowledge Panel"
                          />
                        </div>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5">
                          {currentPersona.role}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                        Claimed
                      </span>
                    </div>

                    <div className="flex items-start gap-3 pb-3 mb-3 border-b border-zinc-200 dark:border-zinc-800">
                      {!imgErrors[currentPersona.id] ? (
                        <img
                          src={currentPersona.image}
                          alt={currentPersona.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImgErrors((prev) => ({
                              ...prev,
                              [currentPersona.id]: true,
                            }))
                          }
                          className="w-14 h-14 rounded-lg object-cover object-top border border-zinc-200 dark:border-zinc-700 shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center font-display font-bold text-sm text-zinc-600 dark:text-zinc-300 shrink-0">
                          {currentPersona.initials}
                        </div>
                      )}
                      <div className="text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-300 leading-snug">
                        <p className="line-clamp-3">{currentPersona.snippet}</p>
                        <span className="text-blue-600 dark:text-blue-400 font-medium mt-1 inline-block">
                          Wikipedia
                        </span>
                      </div>
                    </div>

                    <dl className="space-y-1 text-[11px] mb-3">
                      {[
                        { label: "Location", value: currentPersona.born },
                        { label: "Education", value: currentPersona.education },
                        { label: "Organizations", value: currentPersona.organizations },
                        { label: "Known for", value: currentPersona.knownFor },
                        { label: "Publications", value: currentPersona.books },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex justify-between gap-3 py-1 border-b border-zinc-200/70 dark:border-zinc-800/70 last:border-b-0"
                        >
                          <dt className="text-zinc-500 dark:text-zinc-400 shrink-0">
                            {row.label}
                          </dt>
                          <dd className="text-zinc-900 dark:text-zinc-100 font-medium text-right truncate">
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800">
                      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                        Verified Profiles
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-zinc-700 dark:text-zinc-300">
                        {["Wikipedia", "LinkedIn", "X", "Crunchbase"].map((net, i) => (
                          <span key={net} className="inline-flex items-center gap-1">
                            {i > 0 && (
                              <span className="text-zinc-300 dark:text-zinc-700 mr-1.5" aria-hidden="true">
                                ·
                              </span>
                            )}
                            <CheckCircle2 className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                            <span>{net}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Organic Results */}
                <div className="lg:col-span-7 space-y-3.5 order-2 lg:order-1">
                  <div className="pb-3.5 border-b border-zinc-100 dark:border-zinc-800/70">
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 mb-0.5">
                      <Globe className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span className="truncate">
                        {currentPersona.name.toLowerCase().replace(/[^a-z]/g, "")}.com
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Official site
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-[15px] font-semibold text-[#1a0dab] dark:text-blue-400 leading-snug">
                      {currentPersona.name} — Official Website &amp; Advisory
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mt-0.5 line-clamp-2">
                      Official website for {currentPersona.name} ({currentPersona.role}). Biography, current companies, speaking appearances, and direct press inquiries.
                    </p>
                  </div>

                  <div className="pb-3.5 border-b border-zinc-100 dark:border-zinc-800/70">
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 mb-0.5">
                      <span className="w-3.5 h-3.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-serif font-bold text-[9px] inline-flex items-center justify-center shrink-0">
                        W
                      </span>
                      <span className="truncate">
                        en.wikipedia.org/wiki/{currentPersona.name.replace(/\s+/g, "_")}
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-[15px] font-semibold text-[#1a0dab] dark:text-blue-400 leading-snug">
                      {currentPersona.name} — Wikipedia
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mt-0.5 line-clamp-2">
                      {currentPersona.snippet}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 mb-0.5">
                      <Award className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="truncate">
                        forbes.com/profile/{currentPersona.name.toLowerCase().replace(/[^a-z]+/g, "-")}
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-[15px] font-semibold text-[#1a0dab] dark:text-blue-400 leading-snug">
                      How {currentPersona.name} Built a Leader in {currentPersona.industry.split(",")[0]}
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mt-0.5 line-clamp-2">
                      An in-depth profile covering {currentPersona.name}&apos;s track record at {currentPersona.organizations} and lessons from scaling lasting teams.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-7 space-y-3.5">
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-amber-900 dark:text-amber-200">
                        Mixed results with people who share your name
                      </p>
                      <p className="text-amber-800/80 dark:text-amber-200/80 mt-0.5 leading-relaxed">
                        Without a Wikipedia entry or consistent press coverage, Google mixes your name with unrelated profiles and public directories.
                      </p>
                    </div>
                  </div>

                  <div className="pb-3 border-b border-zinc-100 dark:border-zinc-800/70">
                    <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mb-0.5">
                      peoplesearchdirectory.org/records/{currentPersona.name.toLowerCase().replace(/[^a-z]+/g, "-")}
                    </div>
                    <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {currentPersona.name} — Public Address &amp; Directory Listing
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Unverified public records listing phone numbers and past addresses for 14 people named {currentPersona.name}.
                    </p>
                  </div>

                  <div className="pb-3 border-b border-zinc-100 dark:border-zinc-800/70">
                    <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mb-0.5">
                      x.com/user_98471203
                    </div>
                    <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {currentPersona.name} (@unverified_user)
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Inactive account with no profile photo or verified link back to your business.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <span>
                      Search summaries and AI assistants have too few independent news sources to describe your work accurately.
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 p-5 text-center flex flex-col items-center justify-center min-h-[240px]">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-3">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-semibold font-display text-zinc-900 dark:text-zinc-100 mb-1">
                      No Knowledge Panel Shown
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-xs leading-relaxed mb-4">
                      Google hasn&apos;t connected your name to trusted third-party sources yet, leaving the right side of page one empty.
                    </p>
                    <ul className="w-full text-left space-y-1.5 text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-400 border-t border-zinc-200 dark:border-zinc-800 pt-3">
                      <li className="flex items-center gap-2">
                        <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>Harder for new clients to verify who you are</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>Higher chance of rejection on social verification</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>Weak or missing answers on AI search tools</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Comparison Summary Strip */}
        <div className="rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 pb-4 mb-4 border-b border-zinc-200/80 dark:border-zinc-800">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium mb-1">
                {hasKnowledgePanel ? (
                  <>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-400">
                      With a verified search presence
                    </span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    <span className="text-rose-700 dark:text-rose-400">
                      Without a verified search presence
                    </span>
                  </>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                {hasKnowledgePanel
                  ? "What changes when Google recognizes your brand"
                  : "What happens when prospects can't verify your name"}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onOpenKnowledgePanelTool && (
                <button
                  type="button"
                  onClick={onOpenKnowledgePanelTool}
                  id="homepage-preview-open-kp-tool-btn"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Check Your Knowledge Panel</span>
                  <Search className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                </button>
              )}

              {hasKnowledgePanel ? (
                <button
                  type="button"
                  onClick={handleConsultationClick}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <span>Start Your Wikipedia Review</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setHasKnowledgePanel(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-xs sm:text-sm font-medium transition-opacity cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <span>Preview With Knowledge Panel</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {(hasKnowledgePanel
              ? [
                  {
                    title: "Own Page One",
                    body: "Your official website, Wikipedia page, and press coverage greet every prospect first.",
                  },
                  {
                    title: "Accurate AI Answers",
                    body: "Google AI Overviews, ChatGPT, and Perplexity pull from Wikipedia and press to describe you accurately.",
                  },
                  {
                    title: "Easier Verification",
                    body: "Independent press and a live Knowledge Panel give social platforms the proof they ask for.",
                  },
                  {
                    title: "Shorter Sales Cycles",
                    body: "Buyers, journalists, and investors arrive on calls already trusting your background.",
                  },
                ]
              : [
                  {
                    title: "Lost Inquiries",
                    body: "Prospects quietly move on when a quick Google search turns up nothing concrete about your track record.",
                  },
                  {
                    title: "Name Confusion",
                    body: "Other businesses or people with similar names take up your top search spots.",
                  },
                  {
                    title: "Missing From AI Search",
                    body: "When clients ask AI tools about your company, sparse press coverage leads to incomplete answers.",
                  },
                  {
                    title: "Slower Approvals",
                    body: "Verification requests and media pitches get declined when there is little public proof.",
                  },
                ]
            ).map((item) => (
              <div key={item.title}>
                <h4 className="text-xs sm:text-sm font-semibold font-display text-zinc-950 dark:text-white mb-1">
                  {item.title}
                </h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
