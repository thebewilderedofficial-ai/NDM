import React, { useEffect, useCallback } from "react";
import {
  X,
  ArrowRight,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  BadgeCheck,
  Newspaper,
  AtSign,
  Sparkles,
  ChevronRight,
  Code,
  Lock,
  Search,
} from "lucide-react";
import { Service } from "../types";
import ThemeToggle from "./ThemeToggle";

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  services: Service[];
  activeServiceId?: string;
  activeTool?: string | null;
  activeCompanyPage?: string | null;
  activeLegalPage?: string | null;
  onSelectService: (service: Service) => void;
  onOpenKnowledgePanelTool?: () => void;
  onOpenAboutUs?: () => void;
  onOpenPrivacyPolicy?: () => void;
  onNavigateHome: () => void;
  whatsappNumber: string;
}

export default function NavigationDrawer({
  isOpen,
  onClose,
  services,
  activeServiceId,
  activeTool,
  activeCompanyPage,
  activeLegalPage,
  onSelectService,
  onOpenKnowledgePanelTool,
  onOpenAboutUs,
  onOpenPrivacyPolicy,
  onNavigateHome,
  whatsappNumber,
}: NavigationDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const cleanPhone = whatsappNumber.replace("+", "").replace(/\s/g, "");

  const handleSelect = useCallback(
    (service: Service) => {
      onSelectService(service);
      onClose();
    },
    [onSelectService, onClose]
  );

  const handleNavHome = useCallback(
    (targetId?: string) => {
      onNavigateHome();
      onClose();
      if (targetId) {
        setTimeout(() => {
          const el = document.getElementById(targetId);
          el?.scrollIntoView({ behavior: "smooth" });
        }, 40);
      }
    },
    [onNavigateHome, onClose]
  );

  const getServiceIcon = (id: string) => {
    switch (id) {
      case "wikipedia":
        return (
          <svg
            className="w-4 h-4 text-blue-600 dark:text-blue-400 fill-current shrink-0"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12.09 13.119c-.936 1.932-2.217 4.548-2.853 5.728-.616 1.074-1.127.931-1.532.029-1.406-3.321-4.293-9.144-5.651-12.409-.251-.601-.441-.987-.619-1.139-.181-.15-.554-.24-1.122-.271C.103 5.033 0 4.982 0 4.898v-.455l.052-.045c.924-.005 5.401 0 5.401 0l.051.045v.434c0 .119-.075.176-.225.176l-.564.031c-.485.029-.727.164-.727.436 0 .135.053.33.166.601 1.082 2.646 4.818 10.521 4.818 10.521l.136.046 2.411-4.81-.482-1.067-1.658-3.264s-.318-.654-.428-.872c-.728-1.443-.712-1.518-1.447-1.617-.207-.023-.313-.05-.313-.149v-.468l.06-.045h4.292l.113.037v.451c0 .105-.076.15-.227.15l-.308.047c-.792.061-.661.381-.136 1.422l1.582 3.252 1.758-3.504c.293-.64.233-.801.111-.947-.07-.084-.305-.22-.812-.24l-.201-.021c-.052 0-.098-.015-.145-.051-.045-.031-.067-.076-.067-.129v-.427l.061-.045c1.247-.008 4.043 0 4.043 0l.059.045v.436c0 .121-.059.178-.193.178-.646.03-.782.095-1.023.439-.12.186-.375.589-.646 1.039l-2.301 4.273-.065.135 2.792 5.712.17.048 4.396-10.438c.154-.422.129-.722-.064-.895-.197-.172-.346-.273-.857-.295l-.42-.016c-.061 0-.105-.014-.152-.045-.043-.029-.072-.075-.072-.119v-.436l.059-.045h4.961l.041.045v.437c0 .119-.074.18-.209.18-.648.03-1.127.18-1.443.421-.314.255-.557.616-.736 1.067 0 0-4.043 9.258-5.426 12.339-.525 1.007-1.053.917-1.503-.031-.571-1.171-1.773-3.786-2.646-5.71l.053-.036z" />
          </svg>
        );
      case "instagram-unban":
        return (
          <ShieldCheck className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
        );
      case "username-claim":
        return (
          <AtSign className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
        );
      case "meta-verify":
        return (
          <BadgeCheck className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
        );
      case "news-pr":
        return (
          <Newspaper className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        );
      case "web-development":
        return (
          <Code className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        );
      default:
        return (
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
        );
    }
  };

  const quickLinks = [
    { label: "Services", id: "featured-services" },
    { label: "Track Record", id: "stats-dashboard" },
    { label: "Google Preview", id: "credibility-visualizer" },
    { label: "Wikipedia Reach", id: "homepage-wikipedia-stats" },
    { label: "Client Feedback", id: "testimonials-block" },
    { label: "FAQ", id: "advisory-faq" },
  ];

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-200 ${
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
      id="navigation-drawer-portal"
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs cursor-pointer"
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className={`relative w-full max-w-md bg-white dark:bg-[#09090b] border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col h-full z-10 overflow-hidden text-zinc-900 dark:text-zinc-100 transition-transform duration-200 ease-out will-change-transform ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        id="navigation-drawer-panel"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
          <button
            type="button"
            className="flex items-center gap-2.5 cursor-pointer group text-left"
            onClick={() => handleNavHome()}
          >
            <div className="w-9 h-9 bg-zinc-950 dark:bg-white rounded-xl flex items-center justify-center shrink-0">
              <span className="font-display font-bold text-white dark:text-zinc-950 text-xs tracking-tight">
                NDM
              </span>
            </div>
            <div>
              <span className="font-display font-bold text-zinc-950 dark:text-white text-sm tracking-tight block group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                Notorious Digital Media
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 block">
                notoriousdigitalmedia.com
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition cursor-pointer"
              aria-label="Close menu"
              id="close-navigation-drawer-btn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6 space-y-7 overscroll-contain">
          {/* Tools Section */}
          {onOpenKnowledgePanelTool && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Tools
                </span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  Free Lookup
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onOpenKnowledgePanelTool();
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition group flex items-start gap-3 cursor-pointer ${
                  activeTool === "knowledge-panel-checker"
                    ? "bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30"
                    : "bg-zinc-50/70 dark:bg-[#111114] hover:bg-zinc-100/80 dark:hover:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80"
                }`}
                id="nav-tool-knowledge-panel-checker"
              >
                <div className="w-9 h-9 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0 mt-0.5">
                  <Search className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-zinc-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition truncate">
                      Google Knowledge Panel Checker
                    </h4>
                    <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white group-hover:translate-x-0.5 transition shrink-0" />
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1 mt-0.5">
                    Search live Knowledge Graph records for your entity
                  </p>
                </div>
              </button>
            </div>
          )}

          {/* Services List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Services
              </span>
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                {services.length} services
              </span>
            </div>

            <div className="space-y-2">
              {services.map((service) => {
                const isActive = activeServiceId === service.id;
                return (
                  <button
                    key={service.id}
                    onClick={() => handleSelect(service)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition group flex items-start gap-3 cursor-pointer ${
                      isActive
                        ? "bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30"
                        : "bg-zinc-50/70 dark:bg-[#111114] hover:bg-zinc-100/80 dark:hover:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80"
                    }`}
                    id={`nav-service-link-${service.id}`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0 mt-0.5">
                      {getServiceIcon(service.id)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-display font-semibold text-zinc-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition truncate">
                          {service.title}
                        </h4>
                        <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white group-hover:translate-x-0.5 transition shrink-0" />
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1 mt-0.5">
                        {service.tagline}
                      </p>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                        {service.badge} &middot; {service.avgTimeline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
              On This Page
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quickLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNavHome(link.id)}
                  className="px-3.5 py-2.5 bg-zinc-50 dark:bg-[#111114] hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-xl text-left text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition flex items-center justify-between cursor-pointer"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              ))}
            </div>

            {onOpenAboutUs && (
              <button
                type="button"
                onClick={() => {
                  onOpenAboutUs();
                  onClose();
                }}
                id="nav-about-us-link"
                className={`mt-2.5 w-full px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition flex items-center justify-between cursor-pointer ${
                  activeCompanyPage === "about"
                    ? "bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30 text-blue-600 dark:text-blue-400"
                    : "bg-zinc-50 dark:bg-[#111114] hover:bg-zinc-100 dark:hover:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                <span>About Us</span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              </button>
            )}

            {onOpenPrivacyPolicy && (
              <button
                type="button"
                onClick={() => {
                  onOpenPrivacyPolicy();
                  onClose();
                }}
                id="nav-privacy-policy-link"
                className={`mt-2.5 w-full px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition flex items-center justify-between cursor-pointer ${
                  activeLegalPage === "privacy-policy"
                    ? "bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30 text-blue-600 dark:text-blue-400"
                    : "bg-zinc-50 dark:bg-[#111114] hover:bg-zinc-100 dark:hover:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                <span>Privacy Policy &amp; Refund Terms</span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              </button>
            )}

            <a
              href="https://notoriousdigitalmedia.com"
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 px-3.5 py-2.5 bg-zinc-50 dark:bg-[#111114] hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-xl text-xs font-medium text-blue-600 dark:text-blue-400 transition flex items-center justify-between"
            >
              <span>notoriousdigitalmedia.com</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="p-5 sm:p-6 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#09090b] shrink-0 space-y-3">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>100% Confidential</span>
            </span>
            <span>Direct team replies</span>
          </div>

          <a
            href={`https://api.whatsapp.com/send?phone=${cleanPhone}&text=Hello%20Notorious%20Digital%20Media%2C%20I%20would%20like%20to%20discuss%20your%20services.`}
            target="_blank"
            rel="noreferrer"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm py-3 rounded-xl flex items-center justify-center gap-2 transition"
            id="drawer-whatsapp-btn"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </aside>
    </div>
  );
}
