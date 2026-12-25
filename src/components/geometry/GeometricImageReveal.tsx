"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

export type GeoRevealMode = "vertical" | "horizontal" | "diagonal" | "frame";

interface GeometricImageRevealProps {
  children: ReactNode;
  className?: string;
  mode?: GeoRevealMode;
  delay?: number;
  immediate?: boolean;
  showBrackets?: boolean;
  bracketColor?: "ivory" | "forest" | "terracotta";
}

const CLIP_INIT: Record<GeoRevealMode, string> = {
  vertical: "inset(100% 0% 0% 0%)",
  horizontal: "inset(0% 100% 0% 0%)",
  diagonal: "polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%)",
  frame: "inset(14% 14% 14% 14%)",
};

const CLIP_OPEN: Record<GeoRevealMode, string> = {
  vertical: "inset(0% 0% 0% 0%)",
  horizontal: "inset(0% 0% 0% 0%)",
  diagonal: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
  frame: "inset(0% 0% 0% 0%)",
};

/**
 * Architectural geometric image reveal with optional precision corner
 * drafting brackets that settle on reveal and tighten on hover.
 */
export function GeometricImageReveal({
  children,
  className,
  mode = "vertical",
  delay = 0,
  immediate = false,
  showBrackets = true,
  bracketColor = "terracotta",
}: GeometricImageRevealProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(outerRef, { once: true, amount: 0.08 });
  const visible = immediate || Boolean(prefersReduced) || inView;

  const bColor =
    bracketColor === "forest"
      ? "border-forest/55"
      : bracketColor === "ivory"
      ? "border-ivory/55"
      : "border-terracotta/85";

  return (
    <div ref={outerRef} className={cn("relative", className)}>
      {showBrackets ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute -left-2 -top-2 z-20 h-4 w-4 border-l border-t transition-transform duration-500 ease-out group-hover:-translate-x-1 group-hover:-translate-y-1",
              bColor
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute -bottom-2 -right-2 z-20 h-4 w-4 border-b border-r transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:translate-y-1",
              bColor
            )}
          />
        </>
      ) : null}

      <div className="relative overflow-hidden">
        <motion.div
          className="h-full w-full will-change-transform"
          initial={
            prefersReduced
              ? { clipPath: CLIP_OPEN[mode], opacity: 1 }
              : { clipPath: CLIP_INIT[mode], opacity: 0.72 }
          }
          animate={
            visible
              ? { clipPath: CLIP_OPEN[mode], opacity: 1 }
              : { clipPath: CLIP_INIT[mode], opacity: 0.72 }
          }
          transition={{
            duration: prefersReduced ? 0 : 0.95,
            delay: prefersReduced ? 0 : delay,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          <motion.div
            className="h-full w-full"
            initial={prefersReduced ? { scale: 1 } : { scale: 1.07 }}
            animate={visible ? { scale: 1 } : { scale: 1.07 }}
            transition={{
              duration: prefersReduced ? 0 : 1.25,
              delay: prefersReduced ? 0 : delay,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {children}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
