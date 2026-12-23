import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Menu,
  Gauge,
  ShieldCheck,
  MessageCircle,
  ChevronDown,
  Search,
  Star,
} from "lucide-react";
import { SERVICES_DATA } from "./data";
import { Service, AgencySettings } from "./types";
import ThreeDIcon from "./components/ThreeDIcons";
import StatsDashboard from "./components/StatsDashboard";
import WikipediaRealtimeChart from "./components/WikipediaRealtimeChart";
import ServiceModal from "./components/ServiceModal";
import ServiceUtilityModal from "./components/ServiceUtilityModal";
import ServiceDetailPage from "./components/ServiceDetailPage";
import KnowledgePanelCheckerPage from "./components/KnowledgePanelCheckerPage";
import AboutUsPage from "./components/AboutUsPage";
import PrivacyPolicyPage from "./components/PrivacyPolicyPage";
import {
  applyRouteSeo,
  getSeoRouteByKey,
  getSeoRouteByPath,
  getServicePath,
} from "./seo";
import TypewriterHeadline from "./components/TypewriterHeadline";
import NavigationDrawer from "./components/NavigationDrawer";
import HeroTypewriterVisual from "./components/HeroTypewriterVisual";
import ThemeToggle from "./components/ThemeToggle";
import Footer from "./components/Footer";
import ScrollProgressBar from "./components/ScrollProgressBar";
import ParallaxAmbientGlows from "./components/ParallaxAmbientGlows";
import CredibilityKnowledgeGraphVisualizer from "./components/CredibilityKnowledgeGraphVisualizer";
import RocketWelcomeScreen from "./components/RocketWelcomeScreen";
import HeroTwinklingStars from "./components/HeroTwinklingStars";

const FIXED_WHATSAPP = "+919103908189";
const FIXED_EMAIL = "notoriousdigitalmedia@gmail.com";

const HERO_TYPEWRITER_PHRASES = [
  "build fast, modern websites",
  "publish your Wikipedia page",
  "claim your exact brand handle",
  "get you featured in major press",
  "recover disabled Instagram accounts",
];

const FAQS = [
  {
    q: "What does Wikipedia require for a new page, and can you maintain an existing one?",
    a: "Wikipedia requires independent news coverage about you or your company in respected newspapers or magazines. We review your existing coverage first so you know where you stand before we write a word. For pages that are already live, we also provide round-the-clock monitoring—reversing unauthorized edits, fixing broken links, and adding new milestones as your company grows.",
  },
  {
    q: "How do you recover disabled Instagram accounts?",
    a: "Standard in-app appeal forms are filtered by automated systems and rarely reach a person. We screen every case upfront and route accepted cases directly through partner review channels to human reviewers at Meta, maintaining a 100% account recovery rate on accepted cases.",
  },
  {
    q: "Can you claim any inactive username?",
    a: "We help claim handles on Instagram, X (Twitter), TikTok, and YouTube that have been unused for roughly two or more years and match your business name. We never claim active or verified profiles.",
  },
  {
    q: "Do I need to pay everything upfront?",
    a: "It depends on the service. For Wikipedia creation, Instagram account recovery, guaranteed press placements, and custom websites, we review your case upfront and agree on clear milestones before starting.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Our company Instagram was locked right in the middle of a product launch. Their team escalated the case and had us back online in under 36 hours without a single post missing.",
    author: "Elena Rostov",
    role: "VP of Communications, Meridian Group",
    service: "Instagram Account Recovery",
  },
  {
    quote:
      "Getting an official Wikipedia page changed how investors and buyers saw our firm on Google. They wrote a completely neutral, well-sourced article and still keep watch over it every day.",
    author: "Marcus Vance",
    role: "Founder, Vance Luxury Real Estate",
    service: "Wikipedia Page Creation & Protection",
  },
];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | "pr" | "social" | "claim" | "web"
  >("all");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [utilityModalService, setUtilityModalService] = useState<Service | null>(null);
  const [activeServiceDetail, setActiveServiceDetail] = useState<Service | null>(null);
  const [activeTool, setActiveTool] = useState<"knowledge-panel-checker" | null>(null);
  const [activeCompanyPage, setActiveCompanyPage] = useState<"about" | null>(null);
  const [activeLegalPage, setActiveLegalPage] = useState<"privacy-policy" | null>(null);
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);
  const toolsMenuRef = useRef<HTMLDivElement>(null);
  const [hasGemini, setHasGemini] = useState(false);
  const [isNavDrawerOpen, setIsNavDrawerOpen] = useState(false);
  const [showWelcomeScreen, setShowWelcomeScreen] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const headerBrandFillRef = useRef<HTMLSpanElement>(null);

  const handleHeaderScrollProgress = useCallback((progress: number) => {
    if (headerBrandFillRef.current) {
      const rightInset = ((1 - progress) * 100).toFixed(2);
      headerBrandFillRef.current.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
    }
  }, []);

  const handleWelcomeComplete = useCallback(() => {
    setShowWelcomeScreen(false);
  }, []);

  useEffect(() => {
    if (!isToolsMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target as Node)) {
        setIsToolsMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsToolsMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [isToolsMenuOpen]);

  const [heroTypewriter, setHeroTypewriter] = useState({
    phraseIndex: 0,
    isVisible: true,
  });

  const handleTypewriterStateChange = useCallback(
    (st: { phraseIndex: number; isVisible: boolean }) => {
      setHeroTypewriter((prev) => {
        if (prev.phraseIndex === st.phraseIndex && prev.isVisible === st.isVisible) {
          return prev;
        }
        return { phraseIndex: st.phraseIndex, isVisible: st.isVisible };
      });
    },
    []
  );

  const safeNavigateUrl = useCallback((nextUrl: string, mode: "push" | "replace" = "push") => {
    try {
      if (window.location.pathname + window.location.hash !== nextUrl) {
        if (mode === "push") {
          window.history.pushState(null, "", nextUrl);
        } else {
          window.history.replaceState(null, "", nextUrl);
        }
      }
    } catch {
      // Ignore history state restrictions in sandboxed iframes
    }
  }, []);

  useEffect(() => {
    const syncRouteFromLocation = () => {
      // 1. Real clean path routing (primary, Google-indexable URLs)
      const matchedRoute = getSeoRouteByPath(window.location.pathname);
      if (matchedRoute && matchedRoute.path !== "/") {
        if (matchedRoute.key === "page:about") {
          setActiveServiceDetail(null);
          setActiveTool(null);
          setActiveLegalPage(null);
          setActiveCompanyPage("about");
          return;
        }
        if (matchedRoute.key === "legal:privacy-policy") {
          setActiveServiceDetail(null);
          setActiveTool(null);
          setActiveCompanyPage(null);
          setActiveLegalPage("privacy-policy");
          return;
        }
        if (matchedRoute.key === "tool:knowledge-panel-checker") {
          setActiveServiceDetail(null);
          setActiveCompanyPage(null);
          setActiveLegalPage(null);
          setActiveTool("knowledge-panel-checker");
          return;
        }
        if (matchedRoute.key.startsWith("service:")) {
          const serviceId = matchedRoute.key.slice("service:".length);
          const found = SERVICES_DATA.find((s) => s.id === serviceId);
          if (found) {
            setActiveTool(null);
            setActiveCompanyPage(null);
            setActiveLegalPage(null);
            setActiveServiceDetail(found);
            return;
          }
        }
      }

      // 2. Backwards compatibility for legacy #hash links
      const rawHash = window.location.hash.replace("#", "").toLowerCase();
      if (rawHash === "about" || rawHash === "about-us") {
        setActiveServiceDetail(null);
        setActiveTool(null);
        setActiveLegalPage(null);
        setActiveCompanyPage("about");
        safeNavigateUrl("/about", "replace");
        return;
      }

      if (rawHash === "privacy-policy" || rawHash === "privacy") {
        setActiveServiceDetail(null);
        setActiveTool(null);
        setActiveCompanyPage(null);
        setActiveLegalPage("privacy-policy");
        safeNavigateUrl("/privacy-policy", "replace");
        return;
      }

      if (
        rawHash === "tools/knowledge-panel-checker" ||
        rawHash === "knowledge-panel-checker"
      ) {
        setActiveServiceDetail(null);
        setActiveCompanyPage(null);
        setActiveLegalPage(null);
        setActiveTool("knowledge-panel-checker");
        safeNavigateUrl("/tools/knowledge-panel-checker", "replace");
        return;
      }

      const normalizedHash = rawHash
        .replace("service-", "")
        .replace("services/", "")
        .replace("service/", "");
      const hashAlias = normalizedHash === "verification" ? "meta-verify" : normalizedHash;
      if (
        hashAlias &&
        hashAlias !== "featured-services" &&
        hashAlias !== "advisory-faq" &&
        hashAlias !== "testimonials-block" &&
        hashAlias !== "faq-section"
      ) {
        const found = SERVICES_DATA.find((s) => s.id.toLowerCase() === hashAlias);
        if (found) {
          setActiveTool(null);
          setActiveCompanyPage(null);
          setActiveLegalPage(null);
          setActiveServiceDetail(found);
          safeNavigateUrl(getServicePath(found.id), "replace");
          return;
        }
      }

      // 3. Default to homepage
      setActiveServiceDetail(null);
      setActiveTool(null);
      setActiveCompanyPage(null);
      setActiveLegalPage(null);
    };

    syncRouteFromLocation();

    window.addEventListener("popstate", syncRouteFromLocation);
    window.addEventListener("hashchange", syncRouteFromLocation);

    fetch("/api/settings")
      .then((res) => res.json())
      .then((data: AgencySettings) => {
        setHasGemini(data.hasGemini);
      })
      .catch(() => {});

    return () => {
      window.removeEventListener("popstate", syncRouteFromLocation);
      window.removeEventListener("hashchange", syncRouteFromLocation);
    };
  }, [safeNavigateUrl]);

  useEffect(() => {
    if (activeCompanyPage === "about") {
      applyRouteSeo(getSeoRouteByKey("page:about"));
    } else if (activeLegalPage === "privacy-policy") {
      applyRouteSeo(getSeoRouteByKey("legal:privacy-policy"));
    } else if (activeTool === "knowledge-panel-checker") {
      applyRouteSeo(getSeoRouteByKey("tool:knowledge-panel-checker"));
    } else if (activeServiceDetail) {
      applyRouteSeo(getSeoRouteByKey(`service:${activeServiceDetail.id}` as any));
    } else {
      applyRouteSeo(getSeoRouteByKey("home"));
    }
  }, [activeServiceDetail?.id, activeTool, activeCompanyPage, activeLegalPage]);

  const scrollToTopInstant = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const isFirstViewRenderRef = useRef(true);
  useLayoutEffect(() => {
    if (isFirstViewRenderRef.current) {
      isFirstViewRenderRef.current = false;
      return;
    }
    scrollToTopInstant();
  }, [activeServiceDetail?.id, activeTool, activeCompanyPage, activeLegalPage, scrollToTopInstant]);

  const openServicePage = (srv: Service) => {
    setActiveTool(null);
    setActiveCompanyPage(null);
    setActiveLegalPage(null);
    setActiveServiceDetail(srv);
    setIsToolsMenuOpen(false);
    safeNavigateUrl(getServicePath(srv.id), "push");
    scrollToTopInstant();
  };

  const openKnowledgePanelTool = () => {
    setActiveServiceDetail(null);
    setActiveCompanyPage(null);
    setActiveLegalPage(null);
    setActiveTool("knowledge-panel-checker");
    setIsToolsMenuOpen(false);
    safeNavigateUrl("/tools/knowledge-panel-checker", "push");
    scrollToTopInstant();
  };

  const openAboutUs = () => {
    setActiveServiceDetail(null);
    setActiveTool(null);
    setActiveLegalPage(null);
    setActiveCompanyPage("about");
    setIsToolsMenuOpen(false);
    safeNavigateUrl("/about", "push");
    scrollToTopInstant();
  };

  const openPrivacyPolicy = () => {
    setActiveServiceDetail(null);
    setActiveTool(null);
    setActiveCompanyPage(null);
    setActiveLegalPage("privacy-policy");
    setIsToolsMenuOpen(false);
    safeNavigateUrl("/privacy-policy", "push");
    scrollToTopInstant();
  };

  const backToAllServices = () => {
    setActiveServiceDetail(null);
    setActiveTool(null);
    setActiveCompanyPage(null);
    setActiveLegalPage(null);
    setIsToolsMenuOpen(false);
    safeNavigateUrl("/", "push");
    scrollToTopInstant();
  };

  const filteredServices = SERVICES_DATA.filter((srv) => {
    if (selectedCategory === "all") return true;
    if (selectedCategory === "pr") return srv.id === "wikipedia" || srv.id === "news-pr";
    if (selectedCategory === "social")
      return srv.id === "instagram-unban" || srv.id === "meta-verify";
    if (selectedCategory === "claim") return srv.id === "username-claim";
    if (selectedCategory === "web") return srv.id === "web-development";
    return true;
  });

  useEffect(() => {
    if (activeServiceDetail) return;

    const cards = document.querySelectorAll<HTMLElement>(".service-card-reveal-target");
    if (!cards.length) return;

    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => card.classList.add("revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px 40px 0px" }
    );

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        card.classList.add("revealed");
      } else if (!card.classList.contains("revealed")) {
        observer.observe(card);
      }
    });

    return () => observer.disconnect();
  }, [filteredServices, activeServiceDetail]);

  const cleanPhone = FIXED_WHATSAPP.replace("+", "").replace(/\s/g, "");
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
    "Hi Notorious Digital Media, I'd like to discuss a project for my brand."
  )}`;

  if (activeCompanyPage === "about") {
    return (
      <>
        <AboutUsPage
          onBackToHome={backToAllServices}
          onSelectService={openServicePage}
          onOpenKnowledgePanelTool={openKnowledgePanelTool}
          onOpenPrivacyPolicy={openPrivacyPolicy}
          whatsappNumber={FIXED_WHATSAPP}
          agencyEmail={FIXED_EMAIL}
          onOpenMenu={() => setIsNavDrawerOpen(true)}
        />

        <NavigationDrawer
          isOpen={isNavDrawerOpen}
          onClose={() => setIsNavDrawerOpen(false)}
          services={SERVICES_DATA}
          activeTool={activeTool}
          activeCompanyPage={activeCompanyPage}
          activeLegalPage={activeLegalPage}
          onSelectService={openServicePage}
          onOpenKnowledgePanelTool={openKnowledgePanelTool}
          onOpenAboutUs={openAboutUs}
          onOpenPrivacyPolicy={openPrivacyPolicy}
          onNavigateHome={backToAllServices}
          whatsappNumber={FIXED_WHATSAPP}
        />

        {showWelcomeScreen && (
          <RocketWelcomeScreen
            onComplete={handleWelcomeComplete}
            durationSeconds={3.0}
          />
        )}
      </>
    );
  }

  if (activeLegalPage === "privacy-policy") {
    return (
      <>
        <PrivacyPolicyPage
          onBackToHome={backToAllServices}
          onSelectService={openServicePage}
          onOpenKnowledgePanelTool={openKnowledgePanelTool}
          onOpenAboutUs={openAboutUs}
          whatsappNumber={FIXED_WHATSAPP}
          agencyEmail={FIXED_EMAIL}
          onOpenMenu={() => setIsNavDrawerOpen(true)}
        />

        <NavigationDrawer
          isOpen={isNavDrawerOpen}
          onClose={() => setIsNavDrawerOpen(false)}
          services={SERVICES_DATA}
          activeTool={activeTool}
          activeCompanyPage={activeCompanyPage}
          activeLegalPage={activeLegalPage}
          onSelectService={openServicePage}
          onOpenKnowledgePanelTool={openKnowledgePanelTool}
          onOpenAboutUs={openAboutUs}
          onOpenPrivacyPolicy={openPrivacyPolicy}
          onNavigateHome={backToAllServices}
          whatsappNumber={FIXED_WHATSAPP}
        />

        {showWelcomeScreen && (
          <RocketWelcomeScreen
            onComplete={handleWelcomeComplete}
            durationSeconds={3.0}
          />
        )}
      </>
    );
  }

  if (activeTool === "knowledge-panel-checker") {
    const wikiService =
      SERVICES_DATA.find((s) => s.id === "wikipedia") || SERVICES_DATA[0];
    return (
      <>
        <KnowledgePanelCheckerPage
          onBackToHome={backToAllServices}
          onSelectService={openServicePage}
          onOpenQuoteForWikipedia={() => setSelectedService(wikiService)}
          onOpenAboutUs={openAboutUs}
          onOpenPrivacyPolicy={openPrivacyPolicy}
          whatsappNumber={FIXED_WHATSAPP}
          onOpenMenu={() => setIsNavDrawerOpen(true)}
        />

        {selectedService && (
          <ServiceModal
            service={selectedService}
            isOpen={!!selectedService}
            onClose={() => setSelectedService(null)}
            whatsappNumber={FIXED_WHATSAPP}
            agencyEmail={FIXED_EMAIL}
          />
        )}

        <NavigationDrawer
          isOpen={isNavDrawerOpen}
          onClose={() => setIsNavDrawerOpen(false)}
          services={SERVICES_DATA}
          activeTool={activeTool}
          activeCompanyPage={activeCompanyPage}
          activeLegalPage={activeLegalPage}
          onSelectService={openServicePage}
          onOpenKnowledgePanelTool={openKnowledgePanelTool}
          onOpenAboutUs={openAboutUs}
          onOpenPrivacyPolicy={openPrivacyPolicy}
          onNavigateHome={backToAllServices}
          whatsappNumber={FIXED_WHATSAPP}
        />

        {showWelcomeScreen && (
          <RocketWelcomeScreen
            onComplete={handleWelcomeComplete}
            durationSeconds={3.0}
          />
        )}
      </>
    );
  }

  if (activeServiceDetail) {
    return (
      <>
        <ServiceDetailPage
          service={activeServiceDetail}
          allServices={SERVICES_DATA}
          onSelectService={openServicePage}
          onOpenKnowledgePanelTool={openKnowledgePanelTool}
          onOpenAboutUs={openAboutUs}
          onOpenPrivacyPolicy={openPrivacyPolicy}
          onBackToHome={backToAllServices}
          onOpenBriefModal={(srv) => setSelectedService(srv)}
          whatsappNumber={FIXED_WHATSAPP}
          onOpenMenu={() => setIsNavDrawerOpen(true)}
        />

        {selectedService && (
          <ServiceModal
            service={selectedService}
            isOpen={!!selectedService}
            onClose={() => setSelectedService(null)}
            whatsappNumber={FIXED_WHATSAPP}
            agencyEmail={FIXED_EMAIL}
          />
        )}

        <NavigationDrawer
          isOpen={isNavDrawerOpen}
          onClose={() => setIsNavDrawerOpen(false)}
          services={SERVICES_DATA}
          activeServiceId={activeServiceDetail?.id}
          activeTool={activeTool}
          activeCompanyPage={activeCompanyPage}
          activeLegalPage={activeLegalPage}
          onSelectService={openServicePage}
          onOpenKnowledgePanelTool={openKnowledgePanelTool}
          onOpenAboutUs={openAboutUs}
          onOpenPrivacyPolicy={openPrivacyPolicy}
          onNavigateHome={backToAllServices}
          whatsappNumber={FIXED_WHATSAPP}
        />

        {showWelcomeScreen && (
          <RocketWelcomeScreen
            onComplete={handleWelcomeComplete}
            durationSeconds={3.0}
          />
        )}
      </>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#f8f9fb] dark:bg-[#09090b] font-sans text-zinc-900 dark:text-zinc-100 relative selection:bg-blue-600/20 selection:text-blue-700 dark:selection:text-blue-200"
      id="agency-root"
      data-ai-ready={hasGemini ? "true" : "false"}
    >
      {/* 2D Welcome Rocket Launch Animation */}
      {showWelcomeScreen && (
        <RocketWelcomeScreen
          onComplete={handleWelcomeComplete}
          durationSeconds={3.0}
        />
      )}

      {/* Subtle architectural top light */}
      <ParallaxAmbientGlows variant="home" />

      {/* 3-Zone Top Bar */}
      <header
        className="sticky top-0 z-40 bg-white/85 dark:bg-[#09090b]/85 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-900"
        id="agency-header"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Clean Single-Line Wordmark */}
          <button
            type="button"
            onClick={backToAllServices}
            className="text-base sm:text-lg font-bold font-display tracking-tight text-zinc-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2.5"
          >
            <span className="w-7 h-7 rounded-lg bg-blue-600 text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
              N
            </span>
            <span className="relative inline-block">
              <span>Notorious Digital Media</span>
              <span
                ref={headerBrandFillRef}
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-500 dark:to-blue-400 bg-clip-text text-transparent pointer-events-none select-none whitespace-nowrap"
                style={{ clipPath: "inset(0 100% 0 0)" }}
              >
                Notorious Digital Media
              </span>
            </span>
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links including dedicated Tools Menu */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-400"
          >
            <a
              href="#featured-services"
              className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Services
            </a>
            <button
              type="button"
              onClick={() => {
                const wikiSrv = SERVICES_DATA.find((s) => s.id === "wikipedia");
                if (wikiSrv) openServicePage(wikiSrv);
              }}
              className="hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Wikipedia
            </button>

            {/* Separate Tools Dropdown Menu */}
            <div className="relative" ref={toolsMenuRef}>
              <button
                type="button"
                onClick={() => setIsToolsMenuOpen((prev) => !prev)}
                aria-expanded={isToolsMenuOpen}
                aria-haspopup="menu"
                id="header-tools-menu-btn"
                className={`inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isToolsMenuOpen
                    ? "text-blue-600 dark:text-blue-400"
                    : "hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                <span>Tools</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    isToolsMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isToolsMenuOpen && (
                <div
                  role="menu"
                  aria-label="Tools menu"
                  className="absolute left-0 mt-3 w-80 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 shadow-xl p-2 z-50"
                >
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Free Brand Tools
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={openKnowledgePanelTool}
                    className="w-full text-left p-3 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition flex items-start gap-3 cursor-pointer group"
                    id="tools-menu-knowledge-panel-item"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200/80 dark:border-blue-500/25 flex items-center justify-center shrink-0 mt-0.5">
                      <Search className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold font-display text-zinc-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                        Google Knowledge Panel Checker
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                        Search live Knowledge Graph records to see if you have a panel.
                      </p>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <a
              href="/about"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  openAboutUs();
                }
              }}
              className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              id="header-about-us-link"
            >
              About
            </a>
            <a
              href="#advisory-faq"
              className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
          </nav>

          {/* Zone 3: Theme Toggle + Menu Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setIsNavDrawerOpen(true)}
              className="h-10 px-4 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors inline-flex items-center gap-2 text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Open navigation menu"
              id="header-services-menu-btn"
            >
              <Menu className="w-4 h-4 shrink-0" />
              <span>Menu</span>
            </button>
          </div>
        </div>

        <ScrollProgressBar onProgress={handleHeaderScrollProgress} />
      </header>

      {/* Hero Section */}
      <section
        className="pt-14 sm:pt-20 pb-14 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        id="agency-hero"
      >
        <div className="mb-7 flex justify-center min-h-[62px] items-center">
          <HeroTypewriterVisual
            phraseIndex={heroTypewriter.phraseIndex}
            isVisible={heroTypewriter.isVisible}
          />
        </div>

        <h1 className="font-bold font-display text-zinc-950 dark:text-white tracking-tight leading-[1.12] max-w-4xl mx-auto mb-6 text-[clamp(2.1rem,4.5vw,3.75rem)]">
          <span className="block">We build your online reputation</span>
          <span className="block mt-2 min-h-[2.4em] sm:min-h-[1.3em] text-zinc-700 dark:text-zinc-300 text-[clamp(1.65rem,3.6vw,3rem)]">
            <TypewriterHeadline
              phrases={HERO_TYPEWRITER_PHRASES}
              prefix="and"
              isActive={!showWelcomeScreen}
              onStateChange={handleTypewriterStateChange}
            />
          </span>
        </h1>

        <p className="text-sm sm:text-base md:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl mx-auto mb-9">
          Publish and protect your Wikipedia page, recover disabled Instagram accounts, claim inactive brand handles, earn trusted press coverage, or launch a fast new website.
        </p>

        {/* Primary & Secondary Actions */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mb-16">
          <a
            href="#featured-services"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-display font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <span>Explore Services</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </a>

          <button
            type="button"
            onClick={() => {
              const wikiSrv = SERVICES_DATA.find((s) => s.id === "wikipedia");
              if (wikiSrv) openServicePage(wikiSrv);
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-display font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>Wikipedia &amp; Maintenance</span>
            <ArrowUpRight className="w-4 h-4 text-zinc-400 shrink-0" />
          </button>
        </div>

        {/* Authority Stats Board with Subtle Twinkling Stars Background */}
        <div
          className="relative p-4 sm:p-6 rounded-3xl bg-zinc-100/80 dark:bg-[#0d0d10] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden"
          id="stats-dashboard"
        >
          <HeroTwinklingStars />
          <div className="relative z-10">
            <StatsDashboard />
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-zinc-200/80 dark:border-zinc-900"
        id="featured-services"
      >
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
              Services
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
              Six focused ways we strengthen your brand
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
              Every engagement comes with clear timelines, honest eligibility checks upfront, and direct communication.
            </p>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div
            id="category-filters-container"
            className="flex flex-wrap gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
          >
            {[
              { id: "all", label: "All" },
              { id: "pr", label: "Wikipedia & Press" },
              { id: "social", label: "Social Accounts" },
              { id: "claim", label: "Usernames" },
              { id: "web", label: "Websites" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id as any)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          id="agency-services-grid"
        >
          {filteredServices.map((srv, index) => {
            const revealDelayMs = Math.min((index % 3) * 60, 180);
            const toolLabel =
              srv.id === "web-development"
                ? "Site Audit"
                : srv.id === "wikipedia"
                ? "Check Eligibility"
                : srv.id === "username-claim"
                ? "Check Handle"
                : srv.id === "instagram-unban"
                ? "Check Case"
                : srv.id === "meta-verify"
                ? "Check Readiness"
                : "Compare Outlets";

            const isBestSeller = srv.id === "wikipedia";

            return (
              <article
                key={srv.id}
                id={`card-${srv.id}`}
                className={`service-card-reveal-target relative rounded-2xl bg-white dark:bg-[#111114] p-6 flex flex-col justify-between group transition-all duration-200 ${
                  isBestSeller
                    ? "border border-blue-500/45 dark:border-blue-500/40 ring-1 ring-blue-500/15 shadow-[0_10px_30px_-12px_rgba(37,99,235,0.28)] hover:border-blue-500/70 dark:hover:border-blue-400/60"
                    : "border border-zinc-200/90 dark:border-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700"
                }`}
                style={{ "--reveal-delay": `${revealDelayMs}ms` } as React.CSSProperties}
              >
                <div>
                  {/* Card Top Row: Icon + Unboxed Metadata */}
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <button
                      type="button"
                      onClick={() => openServicePage(srv)}
                      className="cursor-pointer"
                      aria-label={`View ${srv.title}`}
                    >
                      <ThreeDIcon serviceId={srv.id} />
                    </button>

                    <div className="text-right text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {srv.avgTimeline}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{srv.difficulty}</span>
                    </div>
                  </div>

                  {/* Title & Inline Best Selling Ribbon */}
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 mb-2">
                    <h3 className="text-[17px] sm:text-lg font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                      <a
                        href={getServicePath(srv.id)}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                            e.preventDefault();
                            openServicePage(srv);
                          }
                        }}
                        className="text-left hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>{srv.title}</span>
                        <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-blue-600 dark:text-blue-400 shrink-0" />
                      </a>
                    </h3>

                    {isBestSeller && (
                      <span
                        className="relative inline-flex items-center gap-1 pl-2 pr-3 py-[3px] rounded-l-sm bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 text-white text-[9.5px] font-display font-bold uppercase tracking-[0.1em] shadow-[0_4px_14px_rgba(37,99,235,0.42)] ring-1 ring-white/20 shrink-0 [clip-path:polygon(0%_0%,100%_0%,calc(100%-6px)_50%,100%_100%,0%_100%)]"
                        aria-label="Best Selling Service"
                      >
                        <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300 shrink-0" />
                        <span>Best Selling</span>
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                    {srv.tagline}. {srv.description}
                  </p>

                  {srv.id === "wikipedia" && (
                    <div className="mb-4 px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/20 text-xs text-blue-800 dark:text-blue-300 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Also includes 24/7 maintenance for existing pages</span>
                    </div>
                  )}

                  {/* Benefits List */}
                  <ul className="space-y-2.5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
                    {srv.benefits.slice(0, 3).map((benefit, bidx) => (
                      <li
                        key={bidx}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 leading-snug"
                      >
                        <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Actions */}
                <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedService(srv)}
                    className="w-full py-2.5 px-4 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white font-display font-semibold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    id={`quote-btn-${srv.id}`}
                  >
                    <span>Request a Quote</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={getServicePath(srv.id)}
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                          e.preventDefault();
                          openServicePage(srv);
                        }
                      }}
                      className="py-2 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1 whitespace-nowrap"
                      id={`view-page-btn-${srv.id}`}
                    >
                      <span>Learn More</span>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setUtilityModalService(srv)}
                      className="py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 text-zinc-700 dark:text-zinc-300 font-medium text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      id={`utility-btn-${srv.id}`}
                    >
                      <Gauge className="w-3.5 h-3.5 shrink-0" />
                      <span>{toolLabel}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Google Search Before / After Interactive Preview */}
      <CredibilityKnowledgeGraphVisualizer
        onOpenConsultation={() => {
          const wikiSrv = SERVICES_DATA.find((s) => s.id === "wikipedia") || SERVICES_DATA[0];
          setSelectedService(wikiSrv);
        }}
        onOpenKnowledgePanelTool={openKnowledgePanelTool}
        whatsappNumber={FIXED_WHATSAPP}
      />

      {/* Wikipedia Reach & Search Impact */}
      <section
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-zinc-200/80 dark:border-zinc-900"
        id="homepage-wikipedia-stats"
      >
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
            Wikipedia &amp; Search Visibility
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-zinc-950 dark:text-white tracking-tight mb-3">
            Wikipedia isn&apos;t just an encyclopedia—it&apos;s public proof of your work
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Search engines, journalists, and AI tools treat Wikipedia as a primary reference. Here is why a well-sourced article carries lasting weight.
          </p>
        </div>

        <WikipediaRealtimeChart />
      </section>

      {/* Client Testimonials */}
      <section
        className="py-20 border-t border-zinc-200/80 dark:border-zinc-900 bg-zinc-50/70 dark:bg-zinc-950"
        id="testimonials-block"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-10">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
              Client Feedback
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
              Trusted by founders, executives, and growing brands
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <figure
                key={idx}
                className="rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-6 sm:p-7 flex flex-col justify-between"
              >
                <blockquote className="text-sm sm:text-base text-zinc-800 dark:text-zinc-200 leading-relaxed mb-6">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold font-display text-zinc-950 dark:text-white">
                      {t.author}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {t.role}
                    </div>
                  </div>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {t.service}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-zinc-200/80 dark:border-zinc-900"
        id="advisory-faq"
      >
        <div className="mb-10">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
            Common Questions
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
            Straight answers before we start
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2">
            How eligibility checks, Instagram recovery, username claims, and payments work.
          </p>
        </div>

        <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80 border-y border-zinc-200/80 dark:border-zinc-800/80">
          {FAQS.map((faq, fidx) => {
            const isOpen = openFaqIndex === fidx;
            const panelId = `home-faq-panel-${fidx}`;
            return (
              <div key={fidx}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : fidx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left group cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold font-display text-zinc-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {faq.q}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 group-hover:border-zinc-300 dark:group-hover:border-zinc-700"
                    }`}
                    aria-hidden="true"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 pr-10 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Bottom Consultation Prompt */}
        <div className="mt-14 rounded-2xl bg-zinc-950 dark:bg-[#111114] border border-zinc-800 p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-lg">
            <h3 className="text-xl sm:text-2xl font-bold font-display text-white tracking-tight">
              Not sure where to start?
            </h3>
            <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">
              Send us your name, handle, or website on WhatsApp. We&apos;ll give you an honest assessment of what&apos;s realistic and what makes sense first.
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full md:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-display font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Message Us on WhatsApp</span>
          </a>
        </div>
      </section>

      {/* Modals */}
      {selectedService && (
        <ServiceModal
          service={selectedService}
          isOpen={!!selectedService}
          onClose={() => setSelectedService(null)}
          whatsappNumber={FIXED_WHATSAPP}
          agencyEmail={FIXED_EMAIL}
        />
      )}

      {utilityModalService && (
        <ServiceUtilityModal
          service={utilityModalService}
          isOpen={!!utilityModalService}
          onClose={() => setUtilityModalService(null)}
          whatsappNumber={FIXED_WHATSAPP}
          onOpenQuote={() => {
            const s = utilityModalService;
            setUtilityModalService(null);
            setSelectedService(s);
          }}
        />
      )}

      {/* Footer */}
      <Footer
        whatsappNumber={FIXED_WHATSAPP}
        agencyEmail={FIXED_EMAIL}
        onSelectService={openServicePage}
        onOpenKnowledgePanelTool={openKnowledgePanelTool}
        onOpenAboutUs={openAboutUs}
        onNavigateHome={backToAllServices}
        onOpenPrivacyPolicy={openPrivacyPolicy}
      />

      {/* Slide-in Navigation Drawer */}
      <NavigationDrawer
        isOpen={isNavDrawerOpen}
        onClose={() => setIsNavDrawerOpen(false)}
        services={SERVICES_DATA}
        activeServiceId={activeServiceDetail?.id}
        activeTool={activeTool}
        activeCompanyPage={activeCompanyPage}
        activeLegalPage={activeLegalPage}
        onSelectService={openServicePage}
        onOpenKnowledgePanelTool={openKnowledgePanelTool}
        onOpenAboutUs={openAboutUs}
        onOpenPrivacyPolicy={openPrivacyPolicy}
        onNavigateHome={backToAllServices}
        whatsappNumber={FIXED_WHATSAPP}
      />
    </div>
  );
}
