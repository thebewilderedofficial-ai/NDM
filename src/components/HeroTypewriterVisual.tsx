import React, { useState, useEffect } from "react";
import { Code2, AtSign, Newspaper, ShieldCheck, Globe } from "lucide-react";

interface HeroTypewriterVisualProps {
  phraseIndex: number;
  isVisible: boolean;
}

const VISUAL_ITEMS = [
  {
    label: "Custom Websites",
    caption: "Clean, fast builds for every device",
    icon: Code2,
    accent: "text-emerald-600 dark:text-emerald-400",
    surface: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-500/25",
  },
  {
    label: "Wikipedia Pages",
    caption: "Neutral writing & long-term protection",
    icon: Globe,
    accent: "text-blue-600 dark:text-blue-400",
    surface: "bg-blue-50 dark:bg-blue-500/10 border-blue-200/80 dark:border-blue-500/25",
  },
  {
    label: "Username Claims",
    caption: "Exact-match brand handles across platforms",
    icon: AtSign,
    accent: "text-sky-600 dark:text-sky-400",
    surface: "bg-sky-50 dark:bg-sky-500/10 border-sky-200/80 dark:border-sky-500/25",
  },
  {
    label: "Press Coverage",
    caption: "Guaranteed features in trusted outlets",
    icon: Newspaper,
    accent: "text-amber-600 dark:text-amber-400",
    surface: "bg-amber-50 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/25",
  },
  {
    label: "Account Recovery",
    caption: "Direct human review with a 100% account recovery rate",
    icon: ShieldCheck,
    accent: "text-rose-600 dark:text-rose-400",
    surface: "bg-rose-50 dark:bg-rose-500/10 border-rose-200/80 dark:border-rose-500/25",
  },
];

export default function HeroTypewriterVisual({
  phraseIndex,
  isVisible,
}: HeroTypewriterVisualProps) {
  const [displayedIndex, setDisplayedIndex] = useState(phraseIndex);

  useEffect(() => {
    if (isVisible) {
      setDisplayedIndex((prev) => (prev !== phraseIndex ? phraseIndex : prev));
    }
  }, [phraseIndex, isVisible]);

  const item = VISUAL_ITEMS[displayedIndex % VISUAL_ITEMS.length];
  const Icon = item.icon;

  return (
    <div
      className={`inline-flex items-center gap-3.5 px-4 py-2.5 rounded-2xl bg-white dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 shadow-sm transition-all duration-300 ease-out ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1.5"
      }`}
    >
      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${item.surface}`}>
        <Icon className={`w-5 h-5 ${item.accent}`} />
      </div>
      <div className="text-left min-w-0">
        <div className="text-sm font-semibold font-display text-zinc-900 dark:text-zinc-100 leading-tight">
          {item.label}
        </div>
        <div className="text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
          {item.caption}
        </div>
      </div>
    </div>
  );
}
