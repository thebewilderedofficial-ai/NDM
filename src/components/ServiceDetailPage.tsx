import React, { useEffect, useLayoutEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  ShieldCheck,
  Clock,
  Award,
  TrendingUp,
  Globe,
  Cpu,
  BadgeCheck,
  MessageCircle,
  HelpCircle,
  ArrowUpRight,
  Menu,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { Service } from "../types";
import { EXTENDED_SERVICE_DATA } from "../data/serviceDetails";
import Interactive3DStage from "./Interactive3DStage";
import WikipediaRealtimeChart from "./WikipediaRealtimeChart";
import ServiceDiagnosticTool from "./ServiceDiagnosticTool";
import ThemeToggle from "./ThemeToggle";
import Footer from "./Footer";
import ScrollProgressBar from "./ScrollProgressBar";
import ParallaxAmbientGlows from "./ParallaxAmbientGlows";
import ThreeDIcon from "./ThreeDIcons";
import WikipediaPricingSection from "./WikipediaPricingSection";
import ServiceInteractiveShowcase from "./ServiceInteractiveShowcase";

interface ServiceDetailPageProps {
  service: Service;
  allServices: Service[];
  onSelectService: (service: Service) => void;
  onOpenKnowledgePanelTool?: () => void;
  onOpenAboutUs?: () => void;
  onOpenPrivacyPolicy?: () => void;
  onBackToHome: () => void;
  onOpenBriefModal: (service: Service) => void;
  whatsappNumber: string;
  onOpenMenu?: () => void;
}

const SHORT_LABELS: Record<string, string> = {
  wikipedia: "Wikipedia",
  "instagram-unban": "Recovery",
  "username-claim": "Usernames",
  "meta-verify": "Verification",
  "news-pr": "Press & PR",
  "web-development": "Websites",
};

export default function ServiceDetailPage({
  service,
  allServices,
  onSelectService,
  onOpenKnowledgePanelTool,
  onOpenAboutUs,
  onOpenPrivacyPolicy,
  onBackToHome,
  onOpenBriefModal,
  whatsappNumber,
  onOpenMenu,
}: ServiceDetailPageProps) {
  const ext =
    EXTENDED_SERVICE_DATA[service.id] || EXTENDED_SERVICE_DATA["wikipedia"];

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  useLayoutEffect(() => {
    setOpenFaqIndex(null);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [service.id]);

  const cleanPhone = whatsappNumber.replace("+", "").replace(/\s/g, "");

  const getWhatsAppUrl = (customText?: string) => {
    const text =
      customText ||
      ext.whatsappPreset ||
      `Hello Notorious Digital Media, I would like to inquire about your ${service.title} service.`;
    return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
      text
    )}`;
  };

  const getIcon = (iconType: string) => {
    switch (iconType) {
      case "Globe":
        return Globe;
      case "ShieldCheck":
        return ShieldCheck;
      case "Cpu":
        return Cpu;
      case "Award":
        return Award;
      case "BadgeCheck":
        return BadgeCheck;
      case "TrendingUp":
        return TrendingUp;
      case "Clock":
        return Clock;
      default:
        return Sparkles;
    }
  };

  return (
    <div
      className="min-h-screen w-full max-w-full overflow-x-clip bg-[#f8f9fb] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 relative transition-colors duration-200"
      id={`service-page-${service.id}`}
    >
      <ParallaxAmbientGlows variant="service" />

      {/* Sticky Sub-Header Navigation */}
      <header
        className="sticky top-0 z-50 bg-white/95 dark:bg-[#09090b]/95 border-b border-zinc-200/90 dark:border-zinc-800/80 w-full"
        id="service-subnav"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left: Back + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 px-3 py-2 rounded-xl transition whitespace-nowrap shrink-0 cursor-pointer"
              id="back-to-home-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Services</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500 min-w-0">
              <span>/</span>
              <span className="text-zinc-900 dark:text-zinc-100 font-medium truncate">
                {service.title}
              </span>
            </div>
          </div>

          {/* Center: Quick Service Switcher */}
          <nav
            aria-label="Switch service"
            className="hidden lg:flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 p-1 rounded-xl shrink-0"
          >
            {allServices.map((srv) => {
              const active = srv.id === service.id;
              return (
                <button
                  key={srv.id}
                  onClick={() => onSelectService(srv)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                  }`}
                >
                  {SHORT_LABELS[srv.id] || srv.title.split(" ")[0]}
                </button>
              );
            })}
          </nav>

          {/* Right: Tools + Theme + Menu */}
          <div className="flex items-center gap-2 shrink-0">
            {onOpenKnowledgePanelTool && (
              <button
                type="button"
                onClick={onOpenKnowledgePanelTool}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20 border border-blue-200/80 dark:border-blue-500/25 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Tools</span>
              </button>
            )}

            <ThemeToggle />

            {onOpenMenu && (
              <button
                onClick={onOpenMenu}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Open Services Navigation Menu"
                id="service-detail-menu-btn"
              >
                <Menu className="w-4 h-4" />
                <span>Menu</span>
              </button>
            )}
          </div>
        </div>

        <ScrollProgressBar gradient={service.gradient} />
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-14 sm:pb-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Content */}
          <div className="lg:col-span-7 text-left">
            <div className="flex items-center gap-4 mb-5">
              <ThreeDIcon serviceId={service.id} size="lg" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {service.badge}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                  <span>Typical timeline: {service.avgTimeline}</span>
                  <span className="text-zinc-400 dark:text-zinc-600 mx-2">&middot;</span>
                  <span>{service.difficulty}</span>
                </p>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-zinc-950 dark:text-white tracking-tight leading-[1.1] mb-5">
              {ext.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6 max-w-2xl">
              {ext.heroSubheadline}
            </p>

            {/* Context Note Card */}
            <div className="bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-2xl p-4 sm:p-5 mb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Why this matters
              </p>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {ext.urgentHook}
              </p>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={() => onOpenBriefModal(service)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-6 py-3.5 rounded-xl shadow-sm transition inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                id="hero-open-brief-btn"
              >
                <span>Request a Quote</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="bg-white dark:bg-[#111114] hover:bg-zinc-50 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-medium text-sm px-6 py-3.5 rounded-xl transition inline-flex items-center justify-center gap-2 whitespace-nowrap"
                id="hero-whatsapp-direct-btn"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            {/* Guarantee Note */}
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-4 flex items-start gap-2 max-w-xl">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{ext.guaranteeText}</span>
            </p>
          </div>

          {/* Right Column: Interactive Quick-Start Card */}
          <div className="lg:col-span-5">
            <Interactive3DStage
              serviceId={service.id}
              title={service.title}
              badge={service.badge}
              gradient={service.gradient}
              whatsappNumber={whatsappNumber}
            />
          </div>
        </div>
      </section>

      {/* Key Metrics Bar */}
      <section className="border-y border-zinc-200/90 dark:border-zinc-800/80 bg-white dark:bg-[#111114] py-8 sm:py-10 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {ext.clientStats.map((st, i) => (
              <div
                key={i}
                className="text-left min-w-0 border-l border-zinc-200 dark:border-zinc-800 pl-4"
              >
                <div className="text-2xl sm:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight tabular-nums">
                  {st.value}
                </div>
                <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mt-1">
                  {st.label}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {st.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Wikipedia Pricing Plans Section */}
      {service.id === "wikipedia" && (
        <WikipediaPricingSection
          whatsappNumber={whatsappNumber}
          onOpenPrivacyPolicy={onOpenPrivacyPolicy}
        />
      )}

      {/* Domain-Specific Interactive Showcase for Each Service */}
      <ServiceInteractiveShowcase
        serviceId={service.id}
        whatsappNumber={whatsappNumber}
        onOpenBrief={() => onOpenBriefModal(service)}
        onOpenKnowledgePanelTool={onOpenKnowledgePanelTool}
      />

      {/* Wikipedia Reach Chart */}
      {service.id === "wikipedia" && (
        <section
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full"
          id="wikipedia-analytics-section"
        >
          <div className="mb-6 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
              Why Wikipedia Matters
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
              Built for global search visibility
            </h2>
          </div>
          <WikipediaRealtimeChart />
        </section>
      )}

      {/* Wikipedia Ongoing Maintenance Section */}
      {service.id === "wikipedia" && ext.maintenanceDetails && (
        <section
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full"
          id="wikipedia-maintenance-section"
        >
          <div className="rounded-3xl bg-white dark:bg-[#111114] border border-blue-200/80 dark:border-blue-500/25 p-6 sm:p-9 lg:p-10 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400 mb-3">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Ongoing Page Maintenance</span>
              <span className="text-zinc-400 dark:text-zinc-600">&middot;</span>
              <span className="text-zinc-500 dark:text-zinc-400">
                24/7 Monitoring Available
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight mb-3">
              {ext.maintenanceDetails.title}
            </h3>

            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed mb-7">
              {ext.maintenanceDetails.description}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-8">
              {ext.maintenanceDetails.features.map((feat, fidx) => (
                <div
                  key={fidx}
                  className="flex items-start gap-3 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 rounded-xl p-3.5 min-w-0"
                >
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-sm text-zinc-700 dark:text-zinc-300 leading-snug">
                    {feat}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <a
                href={getWhatsAppUrl(
                  "Hello Notorious Digital Media, I already have a published Wikipedia page and want to discuss your ongoing page maintenance plan."
                )}
                target="_blank"
                rel="noreferrer"
                className="bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 font-medium text-sm px-6 py-3 rounded-xl inline-flex items-center justify-center gap-2 transition text-center"
                id="wikipedia-maintenance-cta"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{ext.maintenanceDetails.ctaText}</span>
              </a>
              <button
                onClick={() => onOpenBriefModal(service)}
                className="bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-medium text-sm px-5 py-3 rounded-xl transition text-center cursor-pointer"
              >
                Submit Your Page for a Free Check
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Interactive Quick Check Tool */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 w-full">
        <ServiceDiagnosticTool
          serviceId={service.id}
          whatsappNumber={whatsappNumber}
          onOpenBrief={() => onOpenBriefModal(service)}
        />
      </section>

      {/* Benefits Section */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full"
        id="detailed-benefits"
      >
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
            What You Get
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
            How this helps your brand
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
            Clear, measurable outcomes built for founders, public figures, and
            growing companies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ext.detailedBenefits.map((ben, bidx) => {
            const Icon = getIcon(ben.iconType);
            return (
              <div
                key={bidx}
                className="bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-2xl p-6 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors min-w-0"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
                      {ben.impactTag}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold font-display text-zinc-950 dark:text-white mb-2">
                    {ben.title}
                  </h3>

                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {ben.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Step Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full">
        <div className="bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="max-w-2xl mb-8 sm:mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
              Our Process
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
              How we handle your project
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
              A straightforward four-step workflow with clear updates from start
              to finish.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {ext.processSteps.map((ps, pidx) => (
              <div
                key={pidx}
                className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 flex flex-col justify-between min-w-0"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                      0{pidx + 1}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {ps.duration}
                    </span>
                  </div>
                  <h4 className="text-base font-display font-semibold text-zinc-950 dark:text-white mb-2">
                    {ps.title}
                  </h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {ps.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deliverables & Specific FAQs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Deliverables */}
          <div className="lg:col-span-5 bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                <h4 className="text-lg font-semibold font-display text-zinc-950 dark:text-white">
                  What&apos;s Included
                </h4>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                Everything covered in your scope of work:
              </p>

              <ul className="space-y-3">
                {ext.deliverables.map((deliv, didx) => (
                  <li
                    key={didx}
                    className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300"
                  >
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{deliv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800">
              <button
                onClick={() => onOpenBriefModal(service)}
                className="w-full bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 font-medium text-sm py-3 rounded-xl transition text-center cursor-pointer"
              >
                Request a Quote for {service.title}
              </button>
            </div>
          </div>

          {/* Specific FAQs */}
          <div className="lg:col-span-7 bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-2xl p-6 sm:p-7 min-w-0">
            <div className="flex items-center gap-2.5 mb-2">
              <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <h4 className="text-lg font-semibold font-display text-zinc-950 dark:text-white">
                Common Questions
              </h4>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
              Straightforward answers before you get started:
            </p>

            <div className="space-y-3">
              {ext.specificFaqs.map((faq, fidx) => {
                const isOpen = openFaqIndex === fidx;
                const panelId = `service-faq-panel-${service.id}-${fidx}`;
                return (
                  <div
                    key={fidx}
                    className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : fidx)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left group cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-zinc-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-blue-600 dark:text-blue-400" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-4 sm:px-5 pb-4 sm:pb-5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Consultation Card */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-16 w-full">
        <div className="rounded-3xl bg-zinc-950 dark:bg-[#111114] border border-zinc-800 p-8 sm:p-12 text-center shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-3">
            Start a Conversation
          </p>

          <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-white tracking-tight mb-3">
            Ready to move forward?
          </h3>

          <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            {ext.conversionPunch}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => onOpenBriefModal(service)}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm px-7 py-3.5 rounded-xl transition cursor-pointer"
            >
              Request a Quote
            </button>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto bg-white hover:bg-zinc-100 text-zinc-950 font-medium text-sm px-7 py-3.5 rounded-xl inline-flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>WhatsApp (+91 9103908189)</span>
            </a>
          </div>
        </div>
      </section>

      <Footer
        whatsappNumber={whatsappNumber}
        onSelectService={onSelectService}
        onOpenKnowledgePanelTool={onOpenKnowledgePanelTool}
        onOpenAboutUs={onOpenAboutUs}
        onNavigateHome={onBackToHome}
        onOpenPrivacyPolicy={onOpenPrivacyPolicy}
      />
    </div>
  );
}
