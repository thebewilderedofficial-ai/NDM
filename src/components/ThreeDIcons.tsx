import React, { useEffect, useRef, useState } from "react";
import { Globe, ShieldCheck, AtSign, BadgeCheck, Newspaper, Code2 } from "lucide-react";
import { threeIconEngine, RegisteredIconHandle } from "../lib/threeIconEngine";

interface ThreeDIconProps {
  serviceId: string;
  size?: "md" | "lg";
}

const ICON_CONFIG: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    containerClass: string;
    iconClass: string;
    label: string;
  }
> = {
  wikipedia: {
    icon: Globe,
    containerClass:
      "bg-gradient-to-b from-blue-50/90 to-white dark:from-blue-950/35 dark:to-zinc-900/90 border-blue-200/80 dark:border-blue-500/25 shadow-sm shadow-blue-500/5",
    iconClass: "text-blue-600 dark:text-blue-400",
    label: "Wikipedia",
  },
  "instagram-unban": {
    icon: ShieldCheck,
    containerClass:
      "bg-gradient-to-b from-rose-50/90 to-white dark:from-rose-950/35 dark:to-zinc-900/90 border-rose-200/80 dark:border-rose-500/25 shadow-sm shadow-rose-500/5",
    iconClass: "text-rose-600 dark:text-rose-400",
    label: "Account Recovery",
  },
  "username-claim": {
    icon: AtSign,
    containerClass:
      "bg-gradient-to-b from-sky-50/90 to-white dark:from-sky-950/35 dark:to-zinc-900/90 border-sky-200/80 dark:border-sky-500/25 shadow-sm shadow-sky-500/5",
    iconClass: "text-sky-600 dark:text-sky-400",
    label: "Brand Handles",
  },
  "meta-verify": {
    icon: BadgeCheck,
    containerClass:
      "bg-gradient-to-b from-sky-50/90 to-white dark:from-blue-950/35 dark:to-zinc-900/90 border-blue-200/80 dark:border-sky-500/25 shadow-sm shadow-sky-500/5",
    iconClass: "text-blue-600 dark:text-sky-400",
    label: "Verification",
  },
  "news-pr": {
    icon: Newspaper,
    containerClass:
      "bg-gradient-to-b from-amber-50/90 to-white dark:from-amber-950/30 dark:to-zinc-900/90 border-amber-200/80 dark:border-amber-500/25 shadow-sm shadow-amber-500/5",
    iconClass: "text-amber-600 dark:text-amber-400",
    label: "Press Coverage",
  },
  "web-development": {
    icon: Code2,
    containerClass:
      "bg-gradient-to-b from-emerald-50/90 to-white dark:from-emerald-950/30 dark:to-zinc-900/90 border-emerald-200/80 dark:border-emerald-500/25 shadow-sm shadow-emerald-500/5",
    iconClass: "text-emerald-600 dark:text-emerald-400",
    label: "Custom Websites",
  },
};

export default function ThreeDIcon({ serviceId, size = "md" }: ThreeDIconProps) {
  const cfg = ICON_CONFIG[serviceId] || ICON_CONFIG.wikipedia;
  const FallbackIcon = cfg.icon;
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<RegisteredIconHandle | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  const dimPx = size === "lg" ? 68 : 56;
  const boxClass = size === "lg" ? "w-[68px] h-[68px] rounded-2xl" : "w-14 h-14 rounded-2xl";

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const handle = threeIconEngine.registerIcon(serviceId, canvas, dimPx);
    if (!handle) {
      setWebglReady(false);
      return;
    }

    handleRef.current = handle;
    setWebglReady(true);

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            handle.setVisible(entry.isIntersecting);
          }
        },
        { threshold: 0.05, rootMargin: "120px 0px" }
      );
      observer.observe(container);
    }

    // Listen to parent service card hover so hovering anywhere on the card subtly activates the 3D emblem
    const parentCard = container.closest("article");
    const onCardEnter = () => handle.setHovered(true);
    const onCardLeave = () => handle.setHovered(false);
    if (parentCard) {
      parentCard.addEventListener("mouseenter", onCardEnter);
      parentCard.addEventListener("mouseleave", onCardLeave);
    }

    return () => {
      if (parentCard) {
        parentCard.removeEventListener("mouseenter", onCardEnter);
        parentCard.removeEventListener("mouseleave", onCardLeave);
      }
      observer?.disconnect();
      handle.dispose();
      handleRef.current = null;
    };
  }, [serviceId, dimPx]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    handleRef.current?.setHovered(true);
    handleRef.current?.setPointerTilt(nx, ny);
  };

  const handlePointerLeave = () => {
    handleRef.current?.setHovered(false);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative inline-flex items-center justify-center shrink-0 select-none"
      aria-hidden="true"
    >
      <div
        className={`${boxClass} border flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.04] ${cfg.containerClass}`}
      >
        {webglReady ? (
          <canvas
            ref={canvasRef}
            className="w-full h-full block pointer-events-none"
            style={{ width: dimPx, height: dimPx }}
          />
        ) : (
          <FallbackIcon className={size === "lg" ? `w-7 h-7 ${cfg.iconClass}` : `w-6 h-6 ${cfg.iconClass}`} />
        )}
      </div>
    </div>
  );
}
