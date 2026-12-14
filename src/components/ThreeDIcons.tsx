import React from "react";
import { Globe, ShieldCheck, AtSign, BadgeCheck, Newspaper, Code2 } from "lucide-react";

interface ThreeDIconProps {
  serviceId: string;
}

const ICON_CONFIG: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    containerClass: string;
    iconClass: string;
    ringClass: string;
    label: string;
  }
> = {
  wikipedia: {
    icon: Globe,
    containerClass:
      "bg-blue-50 dark:bg-blue-500/10 border-blue-200/80 dark:border-blue-500/20",
    iconClass: "text-blue-600 dark:text-blue-400",
    ringClass: "border-blue-200/50 dark:border-blue-500/15",
    label: "Wikipedia",
  },
  "instagram-unban": {
    icon: ShieldCheck,
    containerClass:
      "bg-rose-50 dark:bg-rose-500/10 border-rose-200/80 dark:border-rose-500/20",
    iconClass: "text-rose-600 dark:text-rose-400",
    ringClass: "border-rose-200/50 dark:border-rose-500/15",
    label: "Account Recovery",
  },
  "username-claim": {
    icon: AtSign,
    containerClass:
      "bg-sky-50 dark:bg-sky-500/10 border-sky-200/80 dark:border-sky-500/20",
    iconClass: "text-sky-600 dark:text-sky-400",
    ringClass: "border-sky-200/50 dark:border-sky-500/15",
    label: "Brand Handles",
  },
  "meta-verify": {
    icon: BadgeCheck,
    containerClass:
      "bg-blue-50 dark:bg-sky-500/10 border-blue-200/80 dark:border-sky-500/20",
    iconClass: "text-blue-600 dark:text-sky-400",
    ringClass: "border-blue-200/50 dark:border-sky-500/15",
    label: "Verification",
  },
  "news-pr": {
    icon: Newspaper,
    containerClass:
      "bg-amber-50 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
    ringClass: "border-amber-200/50 dark:border-amber-500/15",
    label: "Press Coverage",
  },
  "web-development": {
    icon: Code2,
    containerClass:
      "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-500/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
    ringClass: "border-emerald-200/50 dark:border-emerald-500/15",
    label: "Custom Websites",
  },
};

export default function ThreeDIcon({ serviceId }: ThreeDIconProps) {
  const cfg = ICON_CONFIG[serviceId] || ICON_CONFIG.wikipedia;
  const Icon = cfg.icon;

  return (
    <div className="relative inline-flex items-center justify-center" aria-hidden="true">
      <div
        className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${cfg.containerClass}`}
      >
        <Icon className={`w-5 h-5 ${cfg.iconClass}`} />
      </div>
    </div>
  );
}
