import React from "react";
import { ExternalLink, Mail, Globe, ArrowUpRight } from "lucide-react";
import { SERVICES_DATA } from "../data";
import { Service } from "../types";
import { getServicePath } from "../seo";

interface FooterProps {
  whatsappNumber?: string;
  agencyEmail?: string;
  className?: string;
  onSelectService?: (service: Service) => void;
  onOpenKnowledgePanelTool?: () => void;
  onOpenAboutUs?: () => void;
  onNavigateHome?: () => void;
  onOpenPrivacyPolicy?: () => void;
}

export default function Footer({
  whatsappNumber = "+91 9103908189",
  agencyEmail = "notoriousdigitalmedia@gmail.com",
  className = "",
  onSelectService,
  onOpenKnowledgePanelTool,
  onOpenAboutUs,
  onNavigateHome,
  onOpenPrivacyPolicy,
}: FooterProps) {
  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=Hello%20Notorious%20Digital%20Media%2C%20I%20would%20like%20to%20learn%20more%20about%20your%20services.`;

  return (
    <footer
      id="universal-agency-footer"
      className={`relative w-full border-t border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#09090b] text-zinc-600 dark:text-zinc-400 transition-colors ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3.5">
            <button
              type="button"
              className="inline-flex items-center gap-2.5 cursor-pointer group text-left"
              onClick={() => onNavigateHome && onNavigateHome()}
            >
              <div className="w-8 h-8 bg-zinc-950 dark:bg-white rounded-lg flex items-center justify-center shrink-0">
                <span className="font-display font-bold text-white dark:text-zinc-950 text-[11px] tracking-tight">
                  NDM
                </span>
              </div>
              <span className="font-display font-bold text-zinc-950 dark:text-white text-sm tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                Notorious Digital Media
              </span>
            </button>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
              Helping founders, public figures, and brands earn lasting online
              trust through Wikipedia pages, press coverage, account recovery,
              verification, and custom websites.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href={`mailto:${agencyEmail}`}
                id="footer-email-badge"
                className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition"
              >
                <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>{agencyEmail}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <a
                href="https://www.instagram.com/thenotoriousdigital/"
                target="_blank"
                rel="me noopener noreferrer"
                id="footer-instagram-link"
                className="hover:text-zinc-950 dark:hover:text-white transition underline-offset-4 hover:underline"
              >
                Instagram (@thenotoriousdigital)
              </a>
              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                &middot;
              </span>
              <a
                href="https://www.facebook.com/notoriousdigitalmedia/"
                target="_blank"
                rel="me noopener noreferrer"
                id="footer-facebook-link"
                className="hover:text-zinc-950 dark:hover:text-white transition underline-offset-4 hover:underline"
              >
                Facebook
              </a>
            </div>
          </div>

          {/* Services Links */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Services
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {SERVICES_DATA.map((srv) => {
                const servicePath = getServicePath(srv.id);
                return (
                  <a
                    key={srv.id}
                    href={servicePath}
                    onClick={(e) => {
                      if (
                        onSelectService &&
                        !e.metaKey &&
                        !e.ctrlKey &&
                        !e.shiftKey &&
                        !e.altKey &&
                        e.button === 0
                      ) {
                        e.preventDefault();
                        onSelectService(srv);
                      }
                    }}
                    className="text-left text-zinc-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition truncate cursor-pointer"
                  >
                    {srv.title}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Direct Contact & Tools */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Tools &amp; Contact
            </h4>
            <ul className="space-y-2.5 text-sm">
              {onOpenAboutUs && (
                <li>
                  <a
                    href="/about"
                    onClick={(e) => {
                      if (
                        !e.metaKey &&
                        !e.ctrlKey &&
                        !e.shiftKey &&
                        !e.altKey &&
                        e.button === 0
                      ) {
                        e.preventDefault();
                        onOpenAboutUs();
                      }
                    }}
                    id="footer-about-us-link"
                    className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition text-left cursor-pointer"
                  >
                    <span>About Us</span>
                  </a>
                </li>
              )}
              {onOpenKnowledgePanelTool && (
                <li>
                  <a
                    href="/tools/knowledge-panel-checker"
                    onClick={(e) => {
                      if (
                        !e.metaKey &&
                        !e.ctrlKey &&
                        !e.shiftKey &&
                        !e.altKey &&
                        e.button === 0
                      ) {
                        e.preventDefault();
                        onOpenKnowledgePanelTool();
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition text-left cursor-pointer"
                  >
                    <span>Google Knowledge Panel Checker</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  </a>
                </li>
              )}
              <li>
                <a
                  href="https://notoriousdigitalmedia.com"
                  target="_blank"
                  rel="noreferrer"
                  id="footer-website-badge"
                  className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>notoriousdigitalmedia.com</span>
                  <ExternalLink className="w-3 h-3 text-zinc-400 shrink-0" />
                </a>
              </li>
              <li className="pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-900 dark:text-white bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2 rounded-xl transition"
                >
                  <span>Chat on WhatsApp</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-10 pt-6 border-t border-zinc-200 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <p>
              &copy; {new Date().getFullYear()} Notorious Digital Media. All
              rights reserved.
            </p>
            {onOpenPrivacyPolicy && (
              <>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                  &middot;
                </span>
                <a
                  href="/privacy-policy"
                  onClick={(e) => {
                    if (
                      !e.metaKey &&
                      !e.ctrlKey &&
                      !e.shiftKey &&
                      !e.altKey &&
                      e.button === 0
                    ) {
                      e.preventDefault();
                      onOpenPrivacyPolicy();
                    }
                  }}
                  id="footer-privacy-policy-link"
                  className="hover:text-zinc-950 dark:hover:text-white underline-offset-4 hover:underline transition cursor-pointer whitespace-nowrap"
                >
                  Privacy Policy &amp; Refund Terms
                </a>
              </>
            )}
          </div>
          <p>WhatsApp: {whatsappNumber}</p>
        </div>
      </div>
    </footer>
  );
}
