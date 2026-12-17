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
      {/* Clean subtle architectural top light wash (radial gradient, zero blur filter overhead) */}
      <div
        className={`absolute -top-32 left-1/2 -translate-x-1/2 w-[min(1100px,100vw)] h-[460px] ${
          variant === "home"
            ? "bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.08),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.10),transparent_70%)]"
            : "bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.07),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.09),transparent_70%)]"
        }`}
      />
    </div>
  );
}
