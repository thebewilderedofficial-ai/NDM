import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  Check,
  MessageCircle,
  ArrowRight,
  Star,
  Sparkles,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
} from "lucide-react";
import {
  WIKIPEDIA_PRICING_PLANS,
  WikipediaPricingPlan,
} from "../data/serviceDetails";

interface WikipediaPricingSectionProps {
  whatsappNumber: string;
  onOpenPrivacyPolicy?: () => void;
}

function SelectedBorderBeam({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="border-beam-ring pointer-events-none absolute -inset-[1px] z-20 rounded-2xl p-[1.75px] overflow-hidden"
    >
      <div
        className="border-beam-orbit absolute left-1/2 top-1/2 w-[560px] h-[560px]"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg 255deg, rgba(37, 99, 235, 0.35) 295deg, #2563eb 325deg, #38bdf8 346deg, #e0f2fe 356deg, transparent 360deg)",
        }}
      />
    </div>
  );
}

export default function WikipediaPricingSection({
  whatsappNumber,
  onOpenPrivacyPolicy,
}: WikipediaPricingSectionProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<
    WikipediaPricingPlan["id"]
  >("creation-maintenance");
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);

  const sliderRef = useRef<HTMLDivElement | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const lastScrollStateRef = useRef({
    idx: 0,
    left: false,
    right: true,
  });

  const selectedPlan = useMemo(
    () =>
      WIKIPEDIA_PRICING_PLANS.find((p) => p.id === selectedPlanId) ||
      WIKIPEDIA_PRICING_PLANS[1],
    [selectedPlanId]
  );

  const cleanPhone = useMemo(
    () => whatsappNumber.replace("+", "").replace(/\s/g, ""),
    [whatsappNumber]
  );

  const whatsAppUrl = useMemo(() => {
    const benefitsLines = selectedPlan.benefits.map((b) => `• ${b}`).join("\n");

    const message = [
      `Hello Notorious Digital Media, I would like to get started with your Wikipedia service.`,
      ``,
      `*Selected Plan:* ${selectedPlan.name} (${selectedPlan.price})`,
      `*Included Benefits:*`,
      benefitsLines,
      ``,
      `Please share the next steps for an eligibility check and onboarding.`,
    ].join("\n");

    return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
      message
    )}`;
  }, [cleanPhone, selectedPlan]);

  const updateScrollState = useCallback(() => {
    const container = sliderRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);

    const nextLeft = scrollLeft > 8;
    const nextRight = maxScroll - scrollLeft > 8;
    const nextIdx =
      maxScroll <= 4
        ? 0
        : Math.round(
            Math.min(1, Math.max(0, scrollLeft / maxScroll)) *
              (WIKIPEDIA_PRICING_PLANS.length - 1)
          );

    const prev = lastScrollStateRef.current;
    if (
      prev.idx === nextIdx &&
      prev.left === nextLeft &&
      prev.right === nextRight
    ) {
      return;
    }

    lastScrollStateRef.current = {
      idx: nextIdx,
      left: nextLeft,
      right: nextRight,
    };

    if (prev.idx !== nextIdx) setActiveSlideIndex(nextIdx);
    if (prev.left !== nextLeft) setCanScrollLeft(nextLeft);
    if (prev.right !== nextRight) setCanScrollRight(nextRight);
  }, []);

  useEffect(() => {
    const container = sliderRef.current;
    updateScrollState();

    const scheduleUpdate = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = requestAnimationFrame(() => {
        scrollRafRef.current = null;
        updateScrollState();
      });
    };

    window.addEventListener("resize", scheduleUpdate, { passive: true });
    if (container) {
      container.addEventListener("scroll", scheduleUpdate, { passive: true });
    }
    return () => {
      window.removeEventListener("resize", scheduleUpdate);
      if (container) {
        container.removeEventListener("scroll", scheduleUpdate);
      }
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, [updateScrollState]);

  const scrollToSlideDot = (index: number) => {
    const container = sliderRef.current;
    if (!container) return;
    const maxScroll = Math.max(
      0,
      container.scrollWidth - container.clientWidth
    );
    const targetLeft =
      (index / Math.max(1, WIKIPEDIA_PRICING_PLANS.length - 1)) * maxScroll;

    container.scrollTo({
      left: targetLeft,
      behavior: "smooth",
    });
  };

  const stepSlider = (direction: -1 | 1) => {
    const nextIdx = Math.min(
      WIKIPEDIA_PRICING_PLANS.length - 1,
      Math.max(0, activeSlideIndex + direction)
    );
    scrollToSlideDot(nextIdx);
  };

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 w-full"
      id="wikipedia-pricing-section"
    >
      {/* Section Header + Scroll Hint & Slider Arrows */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1.5">
            Transparent Pricing
          </p>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
            Choose the Wikipedia package built for your goals
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed flex flex-wrap items-center gap-2">
            <MoveHorizontal
              className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0"
              aria-hidden="true"
            />
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              Scroll through to select your required plan
            </span>
          </p>
        </div>

        {/* Desktop & Tablet Slider Navigation Controls */}
        <div className="flex items-center gap-2 self-start md:self-end shrink-0">
          <span className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400 mr-1">
            0{activeSlideIndex + 1} / 0{WIKIPEDIA_PRICING_PLANS.length}
          </span>
          <button
            type="button"
            onClick={() => stepSlider(-1)}
            disabled={!canScrollLeft}
            aria-label="Scroll to previous pricing plan"
            className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-800 dark:text-zinc-200 hover:border-blue-500/60 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-35 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer touch-manipulation shadow-xs"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => stepSlider(1)}
            disabled={!canScrollRight}
            aria-label="Scroll to next pricing plan"
            className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-800 dark:text-zinc-200 hover:border-blue-500/60 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-35 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer touch-manipulation shadow-xs"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Slider Track (Raw native speed, zero scroll-smooth lag) */}
      <div className="relative -mx-4 sm:-mx-6 lg:-mx-8">
        <div
          ref={sliderRef}
          className="flex flex-nowrap gap-4 sm:gap-5 overflow-x-auto snap-x snap-proximity sm:snap-none overscroll-x-contain px-4 sm:px-6 lg:px-8 pt-2 pb-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          style={{ WebkitOverflowScrolling: "touch" }}
          role="region"
          aria-label="Wikipedia pricing plans slider"
        >
          {WIKIPEDIA_PRICING_PLANS.map((plan) => {
            const isSelected = plan.id === selectedPlan.id;
            const isFlagship = !!plan.isBestSelling;

            return (
              <div
                key={plan.id}
                id={`wikipedia-plan-${plan.id}`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                onClick={() => setSelectedPlanId(plan.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedPlanId(plan.id);
                  }
                }}
                className={`snap-center shrink-0 w-[80vw] sm:w-[325px] lg:w-[345px] relative rounded-2xl p-4 sm:p-5 flex flex-col justify-between cursor-pointer touch-manipulation select-none text-left bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isSelected
                    ? "shadow-[0_8px_24px_-10px_rgba(37,99,235,0.28)]"
                    : "hover:border-zinc-300 dark:hover:border-zinc-700"
                }`}
              >
                {/* Lightweight GPU-Composited Glowing Blue Running Border Line */}
                <SelectedBorderBeam active={isSelected} />

                <div className="relative z-10">
                  {/* Top Tags Row (Best Selling + Most Value — unified matching design) */}
                  {(plan.isBestSelling || plan.valueLabel) && (
                    <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                      {plan.isBestSelling && (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-[3px] rounded-md bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-300 text-[9px] font-display font-bold uppercase tracking-[0.08em]"
                          aria-label="Best Selling Plan"
                        >
                          <Star className="w-2.5 h-2.5 fill-blue-500/30 text-blue-600 dark:text-blue-300 shrink-0" />
                          <span>Best Selling</span>
                        </span>
                      )}

                      {plan.valueLabel && (
                        <span className="inline-flex items-center gap-1 px-2 py-[3px] rounded-md bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[9px] font-display font-bold uppercase tracking-[0.08em]">
                          <Sparkles className="w-2.5 h-2.5 shrink-0" />
                          <span>{plan.valueLabel}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Title + Selected Check */}
                  <div className="flex items-start justify-between gap-2.5 mb-1">
                    <h3 className="text-[15px] sm:text-base font-bold font-display text-zinc-950 dark:text-white tracking-tight leading-snug">
                      {plan.name}
                    </h3>
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-150 ${
                        isSelected
                          ? "bg-blue-600 text-white"
                          : "border border-zinc-300 dark:border-zinc-700 bg-transparent"
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-snug mb-3.5">
                    {plan.tagline}
                  </p>

                  {/* Price */}
                  <div className="flex items-baseline gap-2 pb-3 mb-3 border-b border-zinc-200/80 dark:border-zinc-800/80">
                    <span className="text-2xl sm:text-[26px] font-bold font-display text-zinc-950 dark:text-white tracking-tight tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {plan.billingNote}
                    </span>
                  </div>

                  {/* Benefits */}
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                    Key Benefits Included
                  </p>
                  <ul className="space-y-1.5 mb-4">
                    {plan.benefits.map((benefit, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300 leading-snug"
                      >
                        <Check
                          className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                            isSelected || isFlagship
                              ? "text-blue-600 dark:text-blue-400"
                              : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Selection Footer State */}
                <div
                  className={`relative z-10 mt-auto w-full py-2 px-3 rounded-lg text-[11px] font-semibold text-center transition-colors duration-150 ${
                    isSelected
                      ? "bg-blue-500/10 text-blue-600 dark:text-blue-300"
                      : "bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {isSelected ? "Selected Plan" : `Select ${plan.price} Plan`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Smooth Slide Dot Indicators — ONLY currently on-screen slide has widened dot */}
      <div
        className="flex items-center justify-center gap-2 mt-0.5 mb-6"
        aria-label="Pricing plan scroll position"
      >
        {WIKIPEDIA_PRICING_PLANS.map((plan, idx) => {
          const isCurrentOnScreen = idx === activeSlideIndex;
          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => scrollToSlideDot(idx)}
              aria-label={`Scroll to ${plan.name} (${plan.price})`}
              aria-current={isCurrentOnScreen ? "true" : undefined}
              className={`h-1.5 rounded-full transition-[width,background-color] duration-200 cursor-pointer touch-manipulation ${
                isCurrentOnScreen
                  ? "w-7 bg-blue-600 dark:bg-blue-500"
                  : "w-1.5 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400 dark:hover:bg-zinc-600"
              }`}
            />
          );
        })}
      </div>

      {/* Unified Get Started WhatsApp Action Bar Below the Slider */}
      <div
        className="rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800/90 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4"
        id="wikipedia-pricing-cta-bar"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-0.5">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Selected Package</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h3 className="text-base sm:text-lg font-bold font-display text-zinc-950 dark:text-white">
              {selectedPlan.name}
            </h3>
            <span className="text-base sm:text-lg font-bold font-display text-blue-600 dark:text-blue-400 tabular-nums">
              {selectedPlan.price}
            </span>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
            Includes {selectedPlan.benefits.length} deliverables. Clicking Get
            Started sends a custom WhatsApp brief with this exact plan&apos;s
            scope and benefits.{" "}
            {onOpenPrivacyPolicy && (
              <>
                By purchasing Wikipedia services, you agree to our{" "}
                <button
                  type="button"
                  onClick={onOpenPrivacyPolicy}
                  className="text-blue-600 dark:text-blue-400 hover:underline underline-offset-2 font-medium cursor-pointer"
                >
                  Privacy Policy &amp; Refund Terms
                </button>
                .
              </>
            )}
          </p>
        </div>

        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noreferrer"
          id="wikipedia-pricing-get-started-btn"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-display font-semibold text-xs sm:text-sm shadow-[0_8px_22px_-6px_rgba(37,99,235,0.45)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}
