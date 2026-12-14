import React from "react";

interface ParallaxAmbientGlowsProps {
  variant?: "home" | "service";
  className?: string;
}

export default function ParallaxAmbientGlows({
  variant = "home",
  className = "",
}: ParallaxAmbientGlowsProps) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none -z-10 ${className}`}
      aria-hidden="true"
    >
      {/* Clean subtle architectural top light wash */}
      <div
        className={`absolute -top-40 left-1/2 -translate-x-1/2 w-[min(1100px,100vw)] h-[460px] rounded-full blur-[120px] ${
          variant === "home"
            ? "bg-blue-500/[0.06] dark:bg-blue-500/[0.07]"
            : "bg-blue-500/[0.05] dark:bg-blue-500/[0.06]"
        }`}
      />
    </div>
  );
}
