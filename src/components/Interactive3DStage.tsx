import React, { useState } from "react";
import {
  ShieldCheck,
  Clock,
  Check,
  ArrowRight,
  MessageCircle,
  Lock,
} from "lucide-react";

interface Interactive3DStageProps {
  serviceId: string;
  title: string;
  badge: string;
  gradient: string;
  whatsappNumber?: string;
}

type PriorityOption = "urgent" | "standard" | "exploring";

const SERVICE_HIGHLIGHTS: Record<string, string[]> = {
  wikipedia: [
    "Full notability check before drafting begins",
    "Neutral, properly cited writing that follows Wikipedia rules",
    "Optional ongoing monitoring to protect your live page",
  ],
  "instagram-unban": [
    "Direct human review for disabled or suspended accounts",
    "No payment required unless your account is restored",
    "Post-recovery security check to help prevent repeat flags",
  ],
  "username-claim": [
    "Feasibility check on inactive or trademarked handles",
    "Clean transfer directly to your official account",
    "Confidential handling for public figures and brands",
  ],
  "meta-verify": [
    "Profile & press audit before submitting your application",
    "Consistent naming and citations across Google and press",
    "Clear roadmap if additional press coverage is needed",
  ],
  "news-pr": [
    "Written by experienced editors in a natural news tone",
    "Guaranteed live links on vetted business & news outlets",
    "Indexed in Google Search and usable for verification",
  ],
  "web-development": [
    "Fast, mobile-first React & Next.js build tailored to your brand",
    "Clean SEO foundations, schema markup, and analytics ready",
    "Full source code ownership with zero ongoing lock-in",
  ],
};

const PRIORITY_OPTIONS: {
  id: PriorityOption;
  label: string;
  note: string;
}[] = [
  {
    id: "urgent",
    label: "Urgent",
    note: "We will prioritize your review and reply right away with next steps.",
  },
  {
    id: "standard",
    label: "This Month",
    note: "We will send a clear scope, realistic timeline, and fixed quote.",
  },
  {
    id: "exploring",
    label: "Just Checking",
    note: "Ask any question — we will give you an honest assessment with no pressure.",
  },
];

export default function Interactive3DStage({
  serviceId,
  title,
  badge,
  whatsappNumber = "+919103908189",
}: Interactive3DStageProps) {
  const [priority, setPriority] = useState<PriorityOption>("standard");

  const cleanPhone = whatsappNumber.replace("+", "").replace(/\s/g, "");
  const highlights =
    SERVICE_HIGHLIGHTS[serviceId] || SERVICE_HIGHLIGHTS["wikipedia"];
  const selectedPriority =
    PRIORITY_OPTIONS.find((opt) => opt.id === priority) || PRIORITY_OPTIONS[1];

  const whatsappMessage = `Hello Notorious Digital Media, I am interested in ${title} (Timeline: ${selectedPriority.label}). Could we review my case?`;
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
    whatsappMessage
  )}`;

  return (
    <div
      className="w-full bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 rounded-3xl p-6 sm:p-7 shadow-sm"
      id={`verification-stage-${serviceId}`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Quick Start
          </p>
          <h3 className="text-base sm:text-lg font-semibold font-display text-zinc-950 dark:text-white mt-0.5">
            Direct Case Review
          </h3>
        </div>
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {badge}
        </span>
      </div>

      {/* Key Highlights */}
      <ul className="space-y-3 mb-6">
        {highlights.map((item, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300"
          >
            <span className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 flex items-center justify-center shrink-0 mt-0.5">
              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            </span>
            <span className="leading-snug">{item}</span>
          </li>
        ))}
      </ul>

      {/* Interactive Timeline Picker */}
      <div className="mb-5">
        <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">
          How soon are you looking to start?
        </label>
        <div className="grid grid-cols-3 gap-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200/80 dark:border-zinc-800">
          {PRIORITY_OPTIONS.map((opt) => {
            const active = priority === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPriority(opt.id)}
                className={`py-2 px-2 rounded-lg text-xs font-medium transition whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2.5 leading-relaxed">
          {selectedPriority.note}
        </p>
      </div>

      {/* Direct WhatsApp Action */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        className="w-full bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 font-medium text-sm py-3.5 px-5 rounded-xl inline-flex items-center justify-center gap-2 transition"
        id="hologram-publish-btn"
      >
        <MessageCircle className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
        <span>Start on WhatsApp</span>
        <ArrowRight className="w-4 h-4 shrink-0" />
      </a>

      {/* Quiet Reassurance Row */}
      <div className="mt-4 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          <span>Fast human reply</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          <span>100% confidential</span>
        </span>
      </div>
    </div>
  );
}
