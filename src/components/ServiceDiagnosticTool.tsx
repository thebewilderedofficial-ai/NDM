import React, { useState } from "react";
import { MessageCircle, CheckCircle2, ArrowUpRight } from "lucide-react";

interface DiagnosticProps {
  serviceId: string;
  whatsappNumber: string;
  onOpenBrief: () => void;
}

export default function ServiceDiagnosticTool({
  serviceId,
  whatsappNumber,
  onOpenBrief,
}: DiagnosticProps) {
  // Wikipedia check states
  const [wikiArticles, setWikiArticles] = useState<number>(4);
  const [isExistingPage, setIsExistingPage] = useState<boolean>(false);

  // Instagram recovery states
  const [banType, setBanType] = useState<string>("tos");
  const [daysBanned, setDaysBanned] = useState<string>("recent");

  // Username claim states
  const [platform, setPlatform] = useState<string>("instagram");
  const [handleLength, setHandleLength] = useState<string>("clean");

  const calculateWikiScore = () => {
    if (isExistingPage) return 99;
    let score = 45;
    if (wikiArticles >= 8) score = 95;
    else if (wikiArticles >= 4) score = 85;
    else if (wikiArticles >= 2) score = 68;
    return score;
  };

  const wikiScore = calculateWikiScore();

  const directWhatsAppLink = (customText: string) => {
    const cleanNum = whatsappNumber.replace("+", "").replace(/\s/g, "");
    return `https://api.whatsapp.com/send?phone=${cleanNum}&text=${encodeURIComponent(
      customText
    )}`;
  };

  return (
    <div
      className="w-full max-w-full bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-3xl p-5 sm:p-7 lg:p-8"
      id="service-diagnostic-tool"
    >
      <div className="pb-5 mb-6 border-b border-zinc-200 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1.5">
          Quick Check
        </p>
        <h4 className="text-xl sm:text-2xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
          {serviceId === "wikipedia" && "Check Your Wikipedia Readiness"}
          {serviceId === "instagram-unban" &&
            "Estimate Your Account Recovery Window"}
          {serviceId === "username-claim" &&
            "Check Your Username Claim Options"}
          {serviceId === "meta-verify" &&
            "Check Your Blue Badge Readiness"}
          {serviceId === "news-pr" && "Compare Press Placement Tiers"}
          {serviceId === "web-development" && "Plan Your New Website"}
        </h4>
      </div>

      {/* Wikipedia Checker */}
      {serviceId === "wikipedia" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                Do you already have a live Wikipedia page?
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsExistingPage(false)}
                  className={`px-3 py-2.5 text-xs font-medium rounded-xl border transition cursor-pointer ${
                    !isExistingPage
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                  }`}
                >
                  No, I need a new page
                </button>
                <button
                  type="button"
                  onClick={() => setIsExistingPage(true)}
                  className={`px-3 py-2.5 text-xs font-medium rounded-xl border transition cursor-pointer ${
                    isExistingPage
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                  }`}
                >
                  Yes, I need updates & care
                </button>
              </div>
            </div>

            {!isExistingPage ? (
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                  How many independent news articles mention you?
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 2, 4, 8].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setWikiArticles(count)}
                      className={`py-2.5 text-xs font-medium rounded-xl border transition cursor-pointer ${
                        wikiArticles === count
                          ? "bg-zinc-950 dark:bg-white border-zinc-950 dark:border-white text-white dark:text-zinc-950"
                          : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {count === 0 ? "None" : count === 8 ? "8+" : `${count}–${count + 1}`}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                  Recommended Plan
                </label>
                <div className="text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 px-3.5 py-2.5 rounded-xl">
                  Ongoing monitoring, vandalism rollbacks, and cited milestone updates.
                </div>
              </div>
            )}
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#111114] border border-blue-200 dark:border-blue-500/30 flex items-center justify-center shrink-0">
                <span className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                  {wikiScore}%
                </span>
              </div>
              <div className="min-w-0">
                <h5 className="text-sm font-display font-semibold text-zinc-950 dark:text-white">
                  {isExistingPage
                    ? "Ready for ongoing Wikipedia maintenance"
                    : wikiScore >= 80
                    ? "Strong candidate for a Wikipedia page"
                    : "Press coverage recommended before drafting"}
                </h5>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
                  {isExistingPage
                    ? "Share your page URL and we can set up monitoring and updates right away."
                    : wikiScore >= 80
                    ? "Your press footprint looks strong for a Wikipedia review. Typical timeline: 1–2 weeks."
                    : "We can pair your Wikipedia work with 2–3 trusted news features first so your draft meets guidelines."}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto shrink-0">
              <button
                onClick={onOpenBrief}
                className="bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-medium px-4 py-2.5 rounded-xl transition text-center whitespace-nowrap cursor-pointer"
              >
                Request Quote
              </button>
              <a
                href={directWhatsAppLink(
                  isExistingPage
                    ? "Hello Notorious Digital Media, I have an existing Wikipedia page and want to discuss ongoing maintenance."
                    : `Hello Notorious Digital Media, my Wikipedia readiness score was ${wikiScore}%. Can you review my press links?`
                )}
                target="_blank"
                rel="noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Send on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Instagram Recovery */}
      {serviceId === "instagram-unban" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                Reason shown by Instagram
              </label>
              <select
                value={banType}
                onChange={(e) => setBanType(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="tos">Community Guidelines / Terms of Use</option>
                <option value="copyright">Copyright or Trademark Claim</option>
                <option value="impersonation">Impersonation / ID Check</option>
                <option value="bot">Automated Activity / Third-Party App</option>
                <option value="unclear">Disabled with No Clear Reason</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                When was the account disabled?
              </label>
              <select
                value={daysBanned}
                onChange={(e) => setDaysBanned(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="recent">Within the last 7 days</option>
                <option value="month">1 to 4 weeks ago</option>
                <option value="extended">Over 1 month ago</option>
              </select>
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>100% account recovery rate on accepted cases</span>
              </div>
              <h5 className="text-sm font-display font-semibold text-zinc-950 dark:text-white">
                Typical review turnaround: 1 week
              </h5>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
                Send your username and a screenshot of the notice so we can
                confirm eligibility before starting.
              </p>
            </div>

            <a
              href={directWhatsAppLink(
                `Hello Notorious Digital Media, my Instagram account is disabled (${banType}, ${daysBanned}). I would like a quick recovery review.`
              )}
              target="_blank"
              rel="noreferrer"
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-5 py-3 rounded-xl inline-flex items-center justify-center gap-2 shrink-0 transition whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Start Recovery on WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      {/* Username Claim */}
      {serviceId === "username-claim" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                Platform
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["Instagram", "X (Twitter)", "TikTok", "YouTube"].map(
                  (plat) => (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => setPlatform(plat.toLowerCase())}
                      className={`py-2.5 text-xs font-medium rounded-xl border transition cursor-pointer ${
                        platform === plat.toLowerCase()
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {plat}
                    </button>
                  )
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                Type of handle
              </label>
              <select
                value={handleLength}
                onChange={(e) => setHandleLength(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="clean">Exact Brand Name (e.g. @Acme)</option>
                <option value="short">Short Handle (3 to 5 letters)</option>
                <option value="generic">First Name or Common Word</option>
              </select>
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="min-w-0">
              <h5 className="text-sm font-display font-semibold text-zinc-950 dark:text-white">
                Good candidate for an inactivity claim
              </h5>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
                Handles that have been inactive for 2+ years can typically be
                reassigned to a matching brand or public figure within 1 week.
              </p>
            </div>
            <a
              href={directWhatsAppLink(
                `Hello Notorious Digital Media, I want to check if a username on ${platform} (${handleLength}) can be claimed.`
              )}
              target="_blank"
              rel="noreferrer"
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-5 py-3 rounded-xl inline-flex items-center justify-center gap-2 shrink-0 transition whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Check Handle on WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      {/* Meta Verification */}
      {serviceId === "meta-verify" && (
        <div className="bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Free profile pre-check included</span>
            </div>
            <h5 className="text-sm font-display font-semibold text-zinc-950 dark:text-white">
              Legacy &amp; Official Blue Badge Review
            </h5>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
              We review your current press coverage, profile history, and search
              results before putting together your submission.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto shrink-0">
            <button
              onClick={onOpenBrief}
              className="bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-medium px-4 py-2.5 rounded-xl transition whitespace-nowrap cursor-pointer"
            >
              Request Quote
            </button>
            <a
              href={directWhatsAppLink(
                "Hello Notorious Digital Media, I would like a review for Meta / Instagram Verification."
              )}
              target="_blank"
              rel="noreferrer"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      {/* Press & PR */}
      {serviceId === "news-pr" && (
        <div className="bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Draft approval before publishing</span>
            </div>
            <h5 className="text-sm font-display font-semibold text-zinc-950 dark:text-white">
              Major Business &amp; News Publications
            </h5>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
              Permanent articles indexed in Google Search — ideal for brand
              trust, investor due diligence, and Wikipedia citations.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto shrink-0">
            <button
              onClick={onOpenBrief}
              className="bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-medium px-4 py-2.5 rounded-xl transition whitespace-nowrap cursor-pointer"
            >
              Request Quote
            </button>
            <a
              href={directWhatsAppLink(
                "Hello Notorious Digital Media, please share your current press publication list and pricing."
              )}
              target="_blank"
              rel="noreferrer"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Get Publication List</span>
            </a>
          </div>
        </div>
      )}

      {/* Web Development */}
      {serviceId === "web-development" && (
        <div className="bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Designed for speed and conversions</span>
            </div>
            <h5 className="text-sm font-display font-semibold text-zinc-950 dark:text-white">
              Custom Company Websites &amp; Landing Pages
            </h5>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
              Modern React &amp; Next.js builds with responsive design, clean
              SEO setup, fast loading, and full code handoff.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto shrink-0">
            <button
              onClick={onOpenBrief}
              className="bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-medium px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer"
            >
              <span>Request Quote</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <a
              href={directWhatsAppLink(
                "Hello Notorious Digital Media, I would like to discuss building a custom website for my brand."
              )}
              target="_blank"
              rel="noreferrer"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
