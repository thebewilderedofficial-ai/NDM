import React, { useLayoutEffect, useState } from "react";
import {
  ArrowLeft,
  Menu,
  Mail,
  ShieldAlert,
  Newspaper,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { Service } from "../types";
import ThemeToggle from "./ThemeToggle";
import Footer from "./Footer";
import ScrollProgressBar from "./ScrollProgressBar";
import ParallaxAmbientGlows from "./ParallaxAmbientGlows";

interface PrivacyPolicyPageProps {
  onBackToHome: () => void;
  onSelectService: (service: Service) => void;
  onOpenKnowledgePanelTool: () => void;
  onOpenAboutUs?: () => void;
  whatsappNumber: string;
  agencyEmail?: string;
  onOpenMenu?: () => void;
}

const SECTIONS = [
  { id: "information-we-collect", label: "01. Information We Collect" },
  { id: "how-we-use-information", label: "02. How We Use Information" },
  { id: "wikipedia-non-refundable", label: "03. Wikipedia & High-Risk Services" },
  { id: "press-and-news-policy", label: "04. Press Releases & News Articles" },
  { id: "third-party-platforms", label: "05. Third-Party Platforms" },
  { id: "confidentiality-retention", label: "06. Confidentiality & Retention" },
  { id: "cookies-storage", label: "07. Browser Storage" },
  { id: "your-rights-contact", label: "08. Your Rights & Contact" },
] as const;

export default function PrivacyPolicyPage({
  onBackToHome,
  onSelectService,
  onOpenKnowledgePanelTool,
  onOpenAboutUs,
  whatsappNumber,
  agencyEmail = "notoriousdigitalmedia@gmail.com",
  onOpenMenu,
}: PrivacyPolicyPageProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>(SECTIONS[0].id);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const handleJumpToSection = (id: string) => {
    setActiveSectionId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const mailtoUrl = `mailto:${agencyEmail}?subject=${encodeURIComponent(
    "Privacy Policy & Service Terms Inquiry — Notorious Digital Media"
  )}&body=${encodeURIComponent(
    "Hello Notorious Digital Media,\n\nI have a question regarding your Privacy Policy or service terms.\n\nName / Brand:\nInquiry:\n\nThank you."
  )}`;

  return (
    <div
      className="min-h-screen bg-[#f8f9fb] dark:bg-[#09090b] font-sans text-zinc-900 dark:text-zinc-100 relative selection:bg-blue-600/20 selection:text-blue-700 dark:selection:text-blue-200 transition-colors duration-200"
      id="privacy-policy-page"
    >
      <ParallaxAmbientGlows variant="service" />

      {/* Sticky Sub-Header */}
      <header
        className="sticky top-0 z-50 bg-white/85 dark:bg-[#09090b]/85 backdrop-blur-md border-b border-zinc-200/90 dark:border-zinc-800/80 w-full"
        id="privacy-subnav"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 px-3 py-2 rounded-xl transition whitespace-nowrap shrink-0 cursor-pointer"
              id="privacy-back-home-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500 min-w-0">
              <span>/</span>
              <span className="text-zinc-900 dark:text-zinc-100 font-medium truncate">
                Privacy Policy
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
                id="privacy-menu-btn"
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-20">
        {/* Page Header */}
        <div className="max-w-3xl mb-12 pb-10 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-3 flex flex-wrap items-center gap-2">
            <span className="text-blue-600 dark:text-blue-400 font-semibold">
              Legal &amp; Service Terms
            </span>
            <span aria-hidden="true">&middot;</span>
            <span>Notorious Digital Media</span>
            <span aria-hidden="true">&middot;</span>
            <span>Last updated December 2026</span>
          </p>

          <h1 className="font-bold font-display text-zinc-950 dark:text-white tracking-tight leading-[1.1] text-[clamp(2rem,4vw,3.25rem)] mb-4">
            Privacy Policy &amp; Refund Terms
          </h1>

          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
            How we collect, protect, and use information submitted to Notorious
            Digital Media, along with the non-refundable fulfillment terms that
            govern high-risk services including Wikipedia page creation, press
            releases, and news placements.
          </p>
        </div>

        {/* Key Policy Summary Strip (single-level hairline surfaces) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-14">
          <div className="rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <h2 className="text-sm font-bold font-display text-zinc-950 dark:text-white">
                Wikipedia &amp; High-Risk Services Are Non-Refundable
              </h2>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              We guarantee successful publishing only. If a Wikipedia page is
              deleted or draftified—including due to fake, unreliable, or
              blacklisted links provided by the client—no refund is issued. We
              can only help improve or republish the page once guidelines are
              met.
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400">
              <Newspaper className="w-5 h-5 shrink-0" />
              <h2 className="text-sm font-bold font-display text-zinc-950 dark:text-white">
                Press Releases &amp; News Articles Are Final
              </h2>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              All press releases and news articles are permanently delivered.
              Once published or delivered, the service is considered completed
              as done and no refunds can be made under any circumstances.
            </p>
          </div>
        </div>

        {/* Two-Column Editorial Reading Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Section Index */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-3 px-3">
              On this page
            </p>
            <nav aria-label="Privacy policy sections" className="space-y-0.5">
              {SECTIONS.map((sec) => {
                const isActive = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleJumpToSection(sec.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap truncate ${
                      isActive
                        ? "bg-white dark:bg-[#111114] text-blue-600 dark:text-blue-400 font-semibold border border-zinc-200/90 dark:border-zinc-800"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white border border-transparent"
                    }`}
                  >
                    {sec.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Policy Prose */}
          <article className="lg:col-span-9 max-w-3xl divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
            {/* 01 */}
            <section
              id="information-we-collect"
              className="pb-10 scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                01. Information We Collect
              </h2>
              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-[1.7]">
                When you contact Notorious Digital Media through our quote
                forms, email, or WhatsApp, or when you engage us for a service,
                we may collect details you voluntarily provide, including:
              </p>
              <ul className="space-y-2.5 text-sm sm:text-[15px] text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                  <span>
                    Contact details such as your full name, company or brand
                    name, email address, and WhatsApp or phone number.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                  <span>
                    Project information including website URLs, social media
                    handles, press links, biographical materials, and supporting
                    documentation submitted for editorial review or account
                    recovery.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                  <span>
                    Public search queries entered into our on-site lookup tools
                    (such as the Google Knowledge Panel Checker or Wikipedia
                    Readiness Checker), used only to retrieve and display live
                    public records for your session.
                  </span>
                </li>
              </ul>
            </section>

            {/* 02 */}
            <section
              id="how-we-use-information"
              className="py-10 scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                02. How We Use Your Information
              </h2>
              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-[1.7]">
                We use the information you share solely to operate our agency
                and deliver requested services:
              </p>
              <ul className="space-y-2.5 text-sm sm:text-[15px] text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                  <span>
                    Reviewing eligibility for Wikipedia publishing, press
                    coverage, username claims, verification, or account
                    recovery.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                  <span>
                    Communicating project updates, draft approvals, milestone
                    schedules, and ongoing page maintenance notices.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                  <span>
                    Preventing fraud, verifying ownership of submitted brand
                    assets, and complying with applicable legal obligations.
                  </span>
                </li>
              </ul>
            </section>

            {/* 03 — Highlighted Core Term */}
            <section
              id="wikipedia-non-refundable"
              className="py-10 scroll-mt-24 space-y-5"
            >
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                03. High-Risk Services &amp; Wikipedia Non-Refundable Policy
              </h2>

              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-display font-semibold text-sm">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Important Notice for Wikipedia Purchases</span>
                </div>
                <p className="text-sm sm:text-[15px] text-zinc-800 dark:text-zinc-200 leading-[1.7]">
                  Many high-risk reputation services, including{" "}
                  <strong>Wikipedia page creation</strong>, are{" "}
                  <strong>strictly non-refundable</strong> due to the nature of
                  independent, community-moderated platforms and third-party
                  editorial rules outside our control.
                </p>
                <p className="text-sm sm:text-[15px] text-zinc-800 dark:text-zinc-200 leading-[1.7]">
                  <strong>We only guarantee a successful page publishing.</strong>{" "}
                  If in any case a client sends us reference links that happen
                  to be fake, fabricated, promotional, or blacklisted—and their
                  Wikipedia page is subsequently deleted or draftified—we are{" "}
                  <strong>not responsible</strong>, and the client will{" "}
                  <strong>not be entitled to any refund</strong>.
                </p>
                <p className="text-sm sm:text-[15px] text-zinc-800 dark:text-zinc-200 leading-[1.7]">
                  In the event a page is deleted or moved back to draft (most
                  commonly when a subject lacks significant coverage in
                  independent, reliable news articles), our only remedy is to
                  help improve the draft or attempt to publish it again once the
                  subject meets Wikipedia&apos;s sourcing and notability
                  guidelines.
                </p>
                <p className="text-sm font-semibold text-zinc-950 dark:text-white pt-1">
                  By purchasing Wikipedia page creation or related Wikipedia
                  services from Notorious Digital Media, you confirm that you
                  have read, understood, and agree to these terms.
                </p>
              </div>

              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-[1.7]">
                Clients are responsible for ensuring that all source links,
                claims, awards, press clippings, and biographical statements
                supplied to our team are authentic, verifiable, and compliant
                with platform guidelines prior to submission.
              </p>
            </section>

            {/* 04 — Press Releases & News Articles */}
            <section
              id="press-and-news-policy"
              className="py-10 scroll-mt-24 space-y-5"
            >
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                04. Press Releases &amp; News Articles Policy
              </h2>

              <div className="rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-display font-semibold text-sm">
                  <Newspaper className="w-4 h-4 shrink-0" />
                  <span>Permanent Delivery &middot; No Refunds</span>
                </div>
                <p className="text-sm sm:text-[15px] text-zinc-800 dark:text-zinc-200 leading-[1.7]">
                  All of our <strong>press releases and news articles</strong>{" "}
                  are <strong>permanently delivered</strong> through partner
                  publications and distribution networks. Once an article or
                  press release has been published and delivered,{" "}
                  <strong>the service is delivered as done</strong>, and{" "}
                  <strong>no refund can be made in that case</strong>.
                </p>
              </div>

              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-[1.7]">
                Please review draft copy, spelling, links, and brand attribution
                carefully before giving final approval for publication, as live
                editorial placements generally cannot be recalled or reversed
                once distributed.
              </p>
            </section>

            {/* 05 */}
            <section
              id="third-party-platforms"
              className="py-10 scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                05. Third-Party Platforms &amp; External Links
              </h2>
              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-[1.7]">
                Notorious Digital Media is an independent digital PR and
                reputation agency. We are not affiliated with, endorsed by, or
                operated by the Wikimedia Foundation (Wikipedia), Meta
                (Instagram/Facebook), Google, X, TikTok, or any news
                publication. Decisions, policy updates, algorithmic changes, and
                post-publication moderation actions made by these third-party
                platforms remain entirely under their own governance and terms.
              </p>
            </section>

            {/* 06 */}
            <section
              id="confidentiality-retention"
              className="py-10 scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                06. Confidentiality, Sharing &amp; Data Retention
              </h2>
              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-[1.7]">
                We do not sell, rent, or trade your personal information to data
                brokers or advertisers. Client briefs and supporting assets are
                kept confidential and shared strictly with team members, editors,
                or distribution partners directly involved in fulfilling your
                requested service.
              </p>
              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-[1.7]">
                We retain project records only for as long as reasonably
                necessary to complete your engagement, maintain active pages or
                press records, resolve disputes, or meet legal and accounting
                obligations.
              </p>
            </section>

            {/* 07 */}
            <section
              id="cookies-storage"
              className="py-10 scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                07. Cookies &amp; Browser Storage
              </h2>
              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-[1.7]">
                Our website uses minimal local browser storage solely to
                remember essential interface preferences such as your selected
                light or dark display theme. We do not use intrusive cross-site
                advertising trackers.
              </p>
            </section>

            {/* 08 */}
            <section
              id="your-rights-contact"
              className="pt-10 scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
                08. Your Rights &amp; Policy Updates
              </h2>
              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-[1.7]">
                You may request access to, correction of, or deletion of the
                personal contact details you have shared with us at any time by
                emailing{" "}
                <a
                  href={`mailto:${agencyEmail}`}
                  className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {agencyEmail}
                </a>
                . We may update this Privacy Policy and our refund terms from
                time to time to reflect service changes or legal requirements;
                updated versions take effect immediately when posted on this
                page.
              </p>
            </section>
          </article>
        </div>

        {/* Bottom Contact Callout */}
        <section className="mt-16 rounded-2xl bg-zinc-950 dark:bg-[#111114] border border-zinc-800 p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-lg">
            <h2 className="text-xl sm:text-2xl font-bold font-display text-white tracking-tight">
              Questions about this policy?
            </h2>
            <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">
              Reach out to our team before placing an order if you want us to
              review your press links or explain our fulfillment terms.
            </p>
          </div>
          <a
            href={mailtoUrl}
            className="w-full md:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-display font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>Email Our Team</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </a>
        </section>
      </main>

      <Footer
        whatsappNumber={whatsappNumber}
        agencyEmail={agencyEmail}
        onSelectService={onSelectService}
        onOpenKnowledgePanelTool={onOpenKnowledgePanelTool}
        onOpenAboutUs={onOpenAboutUs}
        onNavigateHome={onBackToHome}
        onOpenPrivacyPolicy={() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
