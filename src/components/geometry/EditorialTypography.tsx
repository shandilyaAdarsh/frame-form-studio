"use client";

import { useMemo, useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

interface EditorialTypographyProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  delay?: number;
  framedWords?: string[];
  immediate?: boolean;
  frameTone?: "terracotta" | "forest" | "ivory";
}

/**
 * Rectangular-mask editorial typography reveal with optional geometric
 * drafting-frame highlights around key structural words.
 */
export function EditorialTypography({
  lines,
  className,
  lineClassName,
  as = "h2",
  delay = 0,
  framedWords = [],
  immediate = false,
  frameTone = "terracotta",
}: EditorialTypographyProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.06 });
  const visible = immediate || Boolean(prefersReduced) || inView;

  const framedSet = useMemo(
    () => new Set(framedWords.map((w) => w.toUpperCase())),
    [framedWords]
  );

  const Tag = as;

  const toneBorder =
    frameTone === "forest"
      ? "border-forest"
      : frameTone === "ivory"
      ? "border-ivory/75"
      : "border-terracotta text-terracotta";

  const renderLine = (line: string) => {
    if (framedSet.size === 0) return line;
    return line.split(/(\s+)/).map((part, idx) => {
      const clean = part.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
      if (clean && framedSet.has(clean)) {
        return (
          <span
            key={idx}
            className={cn(
              "inline-block border px-2 py-[0.02em] leading-[0.95]",
              toneBorder
            )}
          >
            {part}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div ref={ref}>
      <Tag className={cn("block", className)}>
        {lines.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className={cn("block will-change-transform", lineClassName)}
              initial={
                prefersReduced
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0.01, y: "52%" }
              }
              animate={
                visible
                  ? { opacity: 1, y: "0%" }
                  : prefersReduced
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0.01, y: "52%" }
              }
              transition={{
                duration: prefersReduced ? 0 : 0.8,
                delay: prefersReduced ? 0 : delay + i * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {renderLine(line)}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}
