import React, { useState, useEffect, useRef } from "react";
import { Globe, ShieldCheck, AtSign, BadgeCheck } from "lucide-react";

export default function StatsDashboard() {
  const [progress, setProgress] = useState(1);
  const [hasTriggered, setHasTriggered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setProgress(1);
      setHasTriggered(true);
      return;
    }

    setProgress(0);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasTriggered) return;

    let startTimestamp: number | null = null;
    const duration = 1100;
    let animId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const fraction = Math.min((timestamp - startTimestamp) / duration, 1);
      const eased = 1 - Math.pow(1 - fraction, 3);
      setProgress(eased);
      if (fraction < 1) animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [hasTriggered]);

  const val1 = Math.floor(progress * 142);
  const val2 = Math.floor(progress * 380);
  const val3 = Math.floor(progress * 410);
  const val4 = Math.round(progress * 100);

  const stats = [
    {
      id: "stat-1",
      label: "Wikipedia pages published",
      value: `${val1}+`,
      sub: "Live articles for founders and companies",
      icon: Globe,
      iconStyle: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20",
    },
    {
      id: "stat-2",
      label: "Instagram accounts restored",
      value: `${val2}+`,
      sub: "Disabled pages returned to owners",
      icon: ShieldCheck,
      iconStyle: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border-rose-100 dark:border-rose-500/20",
    },
    {
      id: "stat-3",
      label: "Brand handles claimed",
      value: `${val3}+`,
      sub: "Inactive usernames transferred safely",
      icon: AtSign,
      iconStyle: "text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 border-sky-100 dark:border-sky-500/20",
    },
    {
      id: "stat-4",
      label: "Account recovery rate",
      value: `${val4}%`,
      sub: "Across accepted recovery cases",
      icon: BadgeCheck,
      iconStyle: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20",
    },
  ];

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
      id="stats-dashboard-container"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.id}
            id={stat.id}
            className="rounded-2xl bg-white/95 dark:bg-zinc-900/80 border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-6 text-left transition-colors duration-200 hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {stat.label}
              </span>
              <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${stat.iconStyle}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="text-3xl sm:text-4xl font-bold font-display tabular-nums tracking-tight text-zinc-950 dark:text-white leading-none mb-2">
              {stat.value}
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
              {stat.sub}
            </p>
          </div>
        );
      })}
    </div>
  );
}
