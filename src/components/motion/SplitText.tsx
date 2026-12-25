"use client";

import { useMemo, useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

interface SplitTextProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  delay?: number;
  highlightWords?: string[];
  immediate?: boolean;
}

/**
 * Split-line editorial text reveal.
 * Observes the OUTER non-transformed container so lines translated inside
 * overflow-hidden masks can never miss IntersectionObserver triggers.
 */
export function SplitText({
  lines,
  className,
  lineClassName,
  as = "h2",
  delay = 0,
  highlightWords = [],
  immediate = false,
}: SplitTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(containerRef, { once: true, amount: 0.05 });
  const shouldShow = immediate || Boolean(prefersReduced) || inView;

  const highlightSet = useMemo(
    () => new Set(highlightWords.map((w) => w.toUpperCase())),
    [highlightWords]
  );

  const Tag = as;

  const renderWords = (line: string) => {
    if (highlightSet.size === 0) return line;
    const parts = line.split(/(\s+)/);
    return parts.map((part, idx) => {
      const cleaned = part.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
      if (cleaned && highlightSet.has(cleaned)) {
        return (
          <span key={idx} className="text-lime">
            {part}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div ref={containerRef}>
      <Tag className={cn("block", className)}>
        {lines.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-[0.04em]">
            <motion.span
              className={cn("block will-change-transform", lineClassName)}
              initial={
                prefersReduced
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0.01, y: "48%" }
              }
              animate={
                shouldShow
                  ? { opacity: 1, y: "0%" }
                  : prefersReduced
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0.01, y: "48%" }
              }
              transition={{
                duration: prefersReduced ? 0 : 0.78,
                delay: prefersReduced ? 0 : delay + i * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {renderWords(line)}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}
