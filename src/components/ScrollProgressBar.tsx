import React, { useEffect, useRef } from "react";

interface ScrollProgressBarProps {
  className?: string;
  gradient?: string;
  onProgress?: (progress: number) => void;
}

export default function ScrollProgressBar({
  className = "",
  gradient = "from-blue-600 to-blue-500",
  onProgress,
}: ScrollProgressBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    let currentProgress = 0;
    let targetProgress = 0;
    let rafId: number | null = null;
    let isRunning = false;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const render = (progress: number) => {
      if (barRef.current) {
        barRef.current.style.transform = `scale3d(${progress}, 1, 1)`;
      }
      onProgressRef.current?.(progress);
    };

    const tick = () => {
      if (prefersReducedMotion) {
        currentProgress = targetProgress;
        render(currentProgress);
        isRunning = false;
        rafId = null;
        return;
      }

      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.0008) {
        currentProgress = targetProgress;
        render(currentProgress);
        isRunning = false;
        rafId = null;
        return;
      }

      currentProgress += diff * 0.25;
      render(currentProgress);
      rafId = requestAnimationFrame(tick);
    };

    const updateScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      targetProgress = scrollHeight > 0 ? Math.min(1, Math.max(0, scrollTop / scrollHeight)) : 0;

      if (!isRunning) {
        isRunning = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    updateScroll();
    currentProgress = targetProgress;
    render(currentProgress);

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={`absolute bottom-0 left-0 right-0 h-[2px] pointer-events-none overflow-hidden z-50 ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-zinc-200/70 dark:bg-zinc-800/60" />
      <div
        ref={barRef}
        className={`relative h-full bg-gradient-to-r ${gradient} will-change-transform`}
        style={{
          transform: "scale3d(0, 1, 1)",
          transformOrigin: "left",
        }}
      />
    </div>
  );
}
