import React, { useState, useEffect, useRef } from "react";

interface TypewriterHeadlineProps {
  phrases?: string[];
  prefix?: string;
  isActive?: boolean;
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  className?: string;
  onStateChange?: (state: {
    phraseIndex: number;
    currentText: string;
    isDeleting: boolean;
    isVisible: boolean;
  }) => void;
}

const DEFAULT_PHRASES = [
  "build fast, modern websites",
  "publish your Wikipedia page",
  "claim your exact brand handle",
  "get you featured in major press",
  "recover disabled Instagram accounts",
];

function getPhraseColor(phrase: string) {
  const lower = (phrase || "").toLowerCase();
  if (lower.includes("web")) {
    return {
      text: "text-emerald-600 dark:text-emerald-400",
      cursor: "bg-emerald-600 dark:bg-emerald-400",
    };
  }
  if (lower.includes("wiki")) {
    return {
      text: "text-blue-600 dark:text-blue-400",
      cursor: "bg-blue-600 dark:bg-blue-400",
    };
  }
  if (lower.includes("handle") || lower.includes("claim")) {
    return {
      text: "text-sky-600 dark:text-sky-400",
      cursor: "bg-sky-600 dark:bg-sky-400",
    };
  }
  if (lower.includes("press") || lower.includes("media")) {
    return {
      text: "text-amber-600 dark:text-amber-400",
      cursor: "bg-amber-600 dark:bg-amber-400",
    };
  }
  if (lower.includes("instagram") || lower.includes("recover")) {
    return {
      text: "text-rose-600 dark:text-rose-400",
      cursor: "bg-rose-600 dark:bg-rose-400",
    };
  }
  return {
    text: "text-blue-600 dark:text-blue-400",
    cursor: "bg-blue-600 dark:bg-blue-400",
  };
}

export default function TypewriterHeadline({
  phrases = DEFAULT_PHRASES,
  prefix,
  isActive = true,
  typingSpeed = 52,
  deletingSpeed = 26,
  pauseDuration = 1650,
  className = "",
  onStateChange,
}: TypewriterHeadlineProps) {
  const [currentPhraseIndex, setCurrentPhraseIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const onStateChangeRef = useRef(onStateChange);
  useEffect(() => {
    onStateChangeRef.current = onStateChange;
  });

  // Reset to type cleanly from the start whenever the hero becomes active (e.g., after rocket intro)
  const prevActiveRef = useRef(isActive);
  useEffect(() => {
    if (!prevActiveRef.current && isActive) {
      setCurrentPhraseIndex(0);
      setCurrentText("");
      setIsDeleting(false);
    }
    prevActiveRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    onStateChangeRef.current?.({
      phraseIndex: currentPhraseIndex,
      currentText,
      isDeleting,
      isVisible: !isDeleting || currentText.length > 0,
    });
  }, [currentPhraseIndex, isDeleting, currentText.length > 0]);

  useEffect(() => {
    if (!isActive || phrases.length === 0) return;

    const targetPhrase = phrases[currentPhraseIndex] || "";
    let timer: ReturnType<typeof setTimeout>;

    if (!isDeleting) {
      if (currentText.length < targetPhrase.length) {
        timer = setTimeout(() => {
          setCurrentText(targetPhrase.slice(0, currentText.length + 1));
        }, typingSpeed);
      } else {
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, pauseDuration);
      }
    } else {
      if (currentText.length > 0) {
        timer = setTimeout(() => {
          setCurrentText(targetPhrase.slice(0, currentText.length - 1));
        }, deletingSpeed);
      } else {
        timer = setTimeout(() => {
          setIsDeleting(false);
          setCurrentPhraseIndex((prev) => (prev + 1) % phrases.length);
        }, 200);
      }
    }

    return () => clearTimeout(timer);
  }, [
    isActive,
    currentText,
    isDeleting,
    currentPhraseIndex,
    phrases,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
  ]);

  const currentPhrase = phrases[currentPhraseIndex] || "";
  const colors = getPhraseColor(currentPhrase);

  return (
    <span
      className={`inline-block max-w-full text-center ${className}`}
      aria-live="polite"
    >
      {prefix && (
        <span className="text-zinc-400 dark:text-zinc-500 font-normal mr-2.5">
          {prefix}
        </span>
      )}
      <span className={`${colors.text} transition-colors duration-300`}>
        {currentText || "\u200B"}
      </span>
      <span
        className={`typewriter-caret inline-block ml-1 w-[2.5px] sm:w-[3px] h-[0.82em] align-middle ${colors.cursor} rounded-full transition-colors duration-300`}
        aria-hidden="true"
      />
    </span>
  );
}
