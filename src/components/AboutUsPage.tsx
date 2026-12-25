import React, { useLayoutEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Mail,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
} from "lucide-react";
import { SERVICES_DATA } from "../data";
import { Service } from "../types";
import { getServicePath } from "../seo";
import ThemeToggle from "./ThemeToggle";
import Footer from "./Footer";
import ScrollProgressBar from "./ScrollProgressBar";
import ParallaxAmbientGlows from "./ParallaxAmbientGlows";
import studioHeroImg from "../assets/images/about_editorial_studio_1798013465263.jpg";
import researchDeskImg from "../assets/images/about_research_desk_1798013468201.jpg";

interface AboutUsPageProps {
  onBackToHome: () => void;
  onSelectService: (service: Service) => void;
  onOpenKnowledgePanelTool: () => void;
  onOpenPrivacyPolicy: () => void;
  whatsappNumber: string;
  agencyEmail?: string;
  onOpenMenu?: () => void;
}

const TRACK_RECORD = [
  {
    value: "142+",
    label: "Wikipedia pages published",
    detail: "Neutral, source-backed articles for founders and companies",
  },
  {
    value: "380+",
    label: "Instagram accounts restored",
    detail: "Disabled and locked profiles returned to rightful owners",
  },
  {
    value: "410+",
    label: "Brand handles claimed",
    detail: "Long-inactive usernames transferred safely across platforms",
  },
  {
    value: "100%",
    label: "Account recovery rate",
    detail: "Across accepted Instagram recovery cases",
  },
] as const;

const METHODOLOGY = [
  {
    index: "01",
    title: "Evidence before writing",
    body: "Every Wikipedia and press engagement starts with a candid review of your existing media footprint. We check independent sources against editorial standards upfront so you know what is realistic before commissioning any draft.",
  },
  {
    index: "02",
    title: "Direct human review channels",
    body: "Automated appeal forms keep legitimate founders and brands stuck in endless loops. For accepted Instagram recovery and verification cases, we prepare complete documentation and route reviews through direct partner channels.",
  },
  {
    index: "03",
    title: "Built for long-term trust",
    body: "One-off spikes fade quickly. We focus on durable assets—monitored Wikipedia articles, permanent press placements, clean exact-match handles, and fast websites—so page one of Google keeps working for you year after year.",
  },
] as const;

const STANDARDS = [
  {
    title: "Honest eligibility checks",
    body: "If a Wikipedia draft lacks sufficient independent coverage or a username is actively used, we say so upfront before taking your case.",
  },
  {
    title: "Strict client confidentiality",
    body: "Your press drafts, account recovery details, and brand information remain private. We never resell or publish client records without consent.",
  },
  {
    title: "Clear written terms",
    body: "Scope, timelines, delivery expectations, and non-refundable service terms for Wikipedia and permanent press are laid out plainly in advance.",
  },
] as const;

export default function AboutUsPage({
  onBackToHome,
  onSelectService,
  onOpenKnowledgePanelTool,
  onOpenPrivacyPolicy,
  whatsappNumber,
  agencyEmail = "notoriousdigitalmedia@gmail.com",
  onOpenMenu,
}: AboutUsPageProps) {
  const [studioImgFailed, setStudioImgFailed] = useState(false);
  const [deskImgFailed, setDeskImgFailed] = useState(false);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
    "Hi Notorious Digital Media, I just read your About page and would like to discuss a project for my brand."
  )}`;
  const mailtoUrl = `mailto:${agencyEmail}?subject=${encodeURIComponent(
    "Inquiry — Notorious Digital Media"
  )}&body=${encodeURIComponent(
    "Hello Notorious Digital Media,\n\nI would like to learn more about working with your team.\n\nName / Brand:\nGoal:\n\nThank you."
  )}`;

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    action: () => void
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      action();
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f8f9fb] dark:bg-[#09090b] font-sans text-zinc-900 dark:text-zinc-100 relative selection:bg-blue-600/20 selection:text-blue-700 dark:selection:text-blue-200 transition-colors duration-200"
      id="about-us-page"
    >
      <ParallaxAmbientGlows variant="service" />

      {/* Sticky Sub-Header */}
      <header
        className="sticky top-0 z-50 bg-white/85 dark:bg-[#09090b]/85 backdrop-blur-md border-b border-zinc-200/90 dark:border-zinc-800/80 w-full"
        id="about-subnav"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, onBackToHome)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 px-3 py-2 rounded-xl transition whitespace-nowrap shrink-0 cursor-pointer"
              id="about-back-home-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Home</span>
            </a>

            <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500 min-w-0">
              <span aria-hidden="true">/</span>
              <span className="text-zinc-900 dark:text-zinc-100 font-medium truncate">
                About Us
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />

            {onOpenMenu && (
              <button
                type="button"
                onClick={onOpenMenu}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Open navigation menu"
                id="about-menu-btn"
              >
                <Menu className="w-4 h-4 shrink-0" />
                <span>Menu</span>
              </button>
            )}
          </div>
        </div>

        <ScrollProgressBar />
      </header>

      <main>
        {/* Section 1: Editorial Hero Split */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-3">
                About Notorious Digital Media
              </p>

              <h1 className="font-display font-bold text-zinc-950 dark:text-white tracking-tight leading-[1.1] text-[clamp(2.1rem,4vw,3.45rem)] mb-6">
                Building public credibility that holds up under scrutiny.
              </h1>

              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl mb-4">
                Notorious Digital Media is a digital PR, online reputation, and web development agency serving founders, public figures, and growing companies worldwide.
              </p>

              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl mb-8">
                When investors, journalists, or customers search your name on Google, what appears first shapes every conversation that follows. We focus on the concrete work that builds lasting trust: well-sourced Wikipedia pages, respected press placements, recovered social accounts, verified profiles, exact-match handles, and fast websites.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-display font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  id="about-hero-whatsapp-cta"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Start a Conversation</span>
                </a>

                <a
                  href="#about-capabilities"
                  className="text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white inline-flex items-center gap-1.5 py-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore our practice</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
              </div>

              <div className="mt-8 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                <span>Founded in 2017 by Adnan Javid Khan</span>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                  &middot;
                </span>
                <span>Baramulla, Jammu &amp; Kashmir, India</span>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                  &middot;
                </span>
                <span>Serving clients globally</span>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full aspect-[16/9] lg:aspect-auto lg:min-h-[380px] rounded-2xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-200/70 dark:bg-zinc-900">
                {studioImgFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 text-center bg-gradient-to-br from-zinc-900 to-zinc-800 text-zinc-300">
                    <Building2 className="w-8 h-8 text-blue-400" />
                    <span className="font-display font-semibold text-sm">
                      Notorious Digital Media
                    </span>
                  </div>
                ) : (
                  <img
                    src={studioHeroImg}
                    alt="Minimalist architectural media strategy conference room representing Notorious Digital Media"
                    referrerPolicy="no-referrer"
                    onError={() => setStudioImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Full-Width Verified Track Record Strip */}
        <section
          className="border-y border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#0d0d10]"
          aria-label="Verified track record"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-zinc-200/80 dark:lg:divide-zinc-800/80">
              {TRACK_RECORD.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={
                    idx === 0
                      ? "lg:pr-8"
                      : idx === TRACK_RECORD.length - 1
                      ? "lg:pl-8"
                      : "lg:px-8"
                  }
                >
                  <div className="text-3xl sm:text-4xl font-bold font-display tabular-nums tracking-tight text-zinc-950 dark:text-white leading-none mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm font-medium text-zinc-900 dark:text-zinc-200 mb-1">
                    {stat.label}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: How We Work (Asymmetric Editorial Split) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
                Our Approach
              </p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-zinc-950 dark:text-white tracking-tight mb-4">
                No shortcuts, no automated guesswork
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8">
                Search engines, Wikipedia editors, and platform trust teams are strict for a reason. Our work succeeds because we respect editorial guidelines and focus on real, verifiable signals.
              </p>

              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-200/70 dark:bg-zinc-900">
                {deskImgFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 text-center bg-gradient-to-br from-zinc-900 to-zinc-800 text-zinc-300">
                    <ShieldCheck className="w-8 h-8 text-blue-400" />
                    <span className="font-display font-semibold text-sm">
                      Editorial Research &amp; Verification
                    </span>
                  </div>
                ) : (
                  <img
                    src={researchDeskImg}
                    alt="Editorial researcher reviewing independent press coverage at a dark slate desk"
                    referrerPolicy="no-referrer"
                    onError={() => setDeskImgFailed(true)}
                    className="w-full h-full object-cover object-top"
                  />
                )}
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-zinc-200/80 dark:divide-zinc-800/80 border-y border-zinc-200/80 dark:border-zinc-800/80">
              {METHODOLOGY.map((step) => (
                <div key={step.index} className="py-8 sm:py-9 first:pt-7 last:pb-7">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline">
                    <span className="sm:col-span-2 font-mono tabular-nums text-xs font-medium text-blue-600 dark:text-blue-400">
                      {step.index}.
                    </span>
                    <div className="sm:col-span-10">
                      <h3 className="text-lg sm:text-xl font-bold font-display text-zinc-950 dark:text-white tracking-tight mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {step.body}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Core Practice Areas (Bento Hairline Grid with real SEO links) */}
        <section
          id="about-capabilities"
          className="border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950 py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
                  What We Do
                </p>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-zinc-950 dark:text-white tracking-tight mb-3">
                  Six specialized services under one roof
                </h2>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Everything a founder, executive, creator, or company needs to establish, recover, and protect a credible digital footprint.
                </p>
              </div>

              <a
                href="/tools/knowledge-panel-checker"
                onClick={(e) => handleLinkClick(e, onOpenKnowledgePanelTool)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/50 text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>Free Knowledge Panel Checker</span>
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {SERVICES_DATA.map((srv, idx) => {
                const servicePath = getServicePath(srv.id);
                const isWide = idx === 0;
                return (
                  <a
                    key={srv.id}
                    href={servicePath}
                    onClick={(e) => handleLinkClick(e, () => onSelectService(srv))}
                    className={`group rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 hover:border-blue-500/50 dark:hover:border-blue-500/40 p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                      isWide ? "lg:col-span-2" : ""
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400 mb-4">
                        <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                          0{idx + 1}
                        </span>
                        <span className="tabular-nums">
                          {srv.badge} &middot; {srv.avgTimeline}
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-bold font-display text-zinc-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 tracking-tight transition-colors mb-2">
                        {srv.title}
                      </h3>

                      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                        {srv.tagline}. {srv.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-900 dark:text-zinc-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      <span>View service details</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 shrink-0" />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 5: Operating Standards & Direct Contact */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
              Standards &amp; Transparency
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
              How we work with every client
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-16 border-b border-zinc-200/80 dark:border-zinc-800/80">
            {STANDARDS.map((item) => (
              <div key={item.title}>
                <h3 className="text-base font-bold font-display text-zinc-950 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            <p>
              High-risk services such as Wikipedia creation and permanently delivered press articles carry clear non-refundable terms.
            </p>
            <a
              href="/privacy-policy"
              onClick={(e) => handleLinkClick(e, onOpenPrivacyPolicy)}
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Read Privacy Policy &amp; Refund Terms</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>

          {/* Bottom Contact Block */}
          <div className="mt-14 rounded-2xl bg-zinc-950 dark:bg-[#111114] border border-zinc-800 p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-xl sm:text-2xl font-bold font-display text-white tracking-tight">
                Work directly with our team
              </h2>
              <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">
                Send us your name, company, handle, or website. We respond directly with an honest assessment of what is achievable and the best next step.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-display font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Message on WhatsApp</span>
              </a>

              <a
                href={mailtoUrl}
                className="px-5 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-display font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>Email Us</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer
        whatsappNumber={whatsappNumber}
        agencyEmail={agencyEmail}
        onSelectService={onSelectService}
        onOpenKnowledgePanelTool={onOpenKnowledgePanelTool}
        onOpenAboutUs={() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onNavigateHome={onBackToHome}
        onOpenPrivacyPolicy={onOpenPrivacyPolicy}
      />
    </div>
  );
}
