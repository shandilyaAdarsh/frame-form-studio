"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

export function Wordmark({
  className,
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <Link
      href="/"
      aria-label="FRAME / FORM — Home"
      className={cn(
        "group inline-flex items-center gap-2 font-display text-[15px] font-black tracking-[-0.04em] text-warmwhite uppercase whitespace-nowrap shrink-0",
        className
      )}
      data-cursor="HOME"
    >
      <motion.span
        initial={animated && !prefersReduced ? { opacity: 0, x: -6 } : undefined}
        animate={animated ? { opacity: 1, x: 0 } : undefined}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        FRAME
      </motion.span>
      <motion.span
        aria-hidden="true"
        className="inline-block h-[14px] w-[2px] rotate-[22deg] bg-terracotta transition-transform duration-300 group-hover:rotate-[42deg]"
        initial={animated && !prefersReduced ? { scaleY: 0 } : undefined}
        animate={animated ? { scaleY: 1 } : undefined}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.span
        initial={animated && !prefersReduced ? { opacity: 0, x: 6 } : undefined}
        animate={animated ? { opacity: 1, x: 0 } : undefined}
        transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
      >
        FORM
      </motion.span>
    </Link>
  );
}
