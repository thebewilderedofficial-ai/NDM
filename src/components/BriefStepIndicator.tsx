import React from "react";
import { Check } from "lucide-react";

export interface StepItem {
  id: number;
  label: string;
  description: string;
}

interface BriefStepIndicatorProps {
  steps: StepItem[];
  currentStep: number;
  serviceGradient?: string;
  completionDetail?: string;
  className?: string;
  isProcessing?: boolean;
}

export default function BriefStepIndicator({
  steps,
  currentStep,
  completionDetail,
  className = "",
  isProcessing = false,
}: BriefStepIndicatorProps) {
  const currentStepItem = steps.find((s) => s.id === currentStep) || steps[0];
  const progressPercent = Math.min(
    100,
    Math.max(0, ((currentStep - 1) / Math.max(1, steps.length - 1)) * 100)
  );

  return (
    <div
      className={`bg-zinc-50 dark:bg-zinc-900/60 border-b border-zinc-200 dark:border-zinc-800 px-5 sm:px-6 py-4 transition-colors ${className}`}
      role="progressbar"
      aria-valuenow={currentStep}
      aria-valuemin={1}
      aria-valuemax={steps.length}
      aria-label={`Progress: Step ${currentStep} of ${steps.length} - ${currentStepItem.label}`}
    >
      {/* Top Status Row */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0 text-xs">
          <span className="font-mono text-zinc-500 dark:text-zinc-400">
            Step {currentStep} of {steps.length}
          </span>
          <span className="text-zinc-300 dark:text-zinc-700">&middot;</span>
          <span className="font-medium text-zinc-900 dark:text-white truncate">
            {currentStepItem.label}
          </span>
          {isProcessing && (
            <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
              Working...
            </span>
          )}
        </div>

        {completionDetail && (
          <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[180px] sm:max-w-[260px]">
            {completionDetail}
          </span>
        )}
      </div>

      {/* Horizontal Step Track */}
      <div className="relative flex items-center justify-between">
        <div className="absolute top-3.5 left-4 right-4 h-[2px] bg-zinc-200 dark:bg-zinc-800 rounded-full z-0 overflow-hidden">
          <div
            className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {steps.map((step) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;

          return (
            <div
              key={step.id}
              className="relative z-10 flex flex-col items-center cursor-default"
              title={`${step.label}: ${step.description}`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-semibold transition-all duration-200 ${
                  isCompleted
                    ? "bg-emerald-600 text-white"
                    : isCurrent
                    ? "bg-blue-600 text-white ring-4 ring-blue-600/15 dark:ring-blue-500/20"
                    : "bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400"
                }`}
              >
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                ) : (
                  <span>{step.id}</span>
                )}
              </div>

              <div className="hidden sm:flex flex-col items-center mt-1.5 text-center">
                <span
                  className={`text-xs font-medium ${
                    isCurrent || isCompleted
                      ? "text-zinc-900 dark:text-white"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
