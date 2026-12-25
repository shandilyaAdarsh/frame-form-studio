"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

interface ImageRevealProps {
  children: ReactNode;
  className?: string;
  direction?: "up" | "left" | "right" | "center";
  delay?: number;
  immediate?: boolean;
}

const CLIP_INITIAL = {
  up: "inset(100% 0% 0% 0%)",
  left: "inset(0% 100% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
  center: "inset(12% 12% 12% 12%)",
} as const;

export function ImageReveal({
  children,
  className,
  direction = "up",
  delay = 0,
  immediate = false,
}: ImageRevealProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={cn("relative overflow-hidden will-change-transform", className)}
      initial={
        prefersReduced
          ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }
          : { clipPath: CLIP_INITIAL[direction], opacity: 0.7 }
      }
      {...(immediate
        ? { animate: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 } }
        : {
            whileInView: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 },
            viewport: { once: true, amount: "some" },
          })}
      transition={{
        duration: prefersReduced ? 0 : 1.0,
        delay: prefersReduced ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <motion.div
        className="h-full w-full"
        initial={prefersReduced ? { scale: 1 } : { scale: 1.09 }}
        {...(immediate
          ? { animate: { scale: 1 } }
          : {
              whileInView: { scale: 1 },
              viewport: { once: true, amount: "some" },
            })}
        transition={{
          duration: prefersReduced ? 0 : 1.25,
          delay: prefersReduced ? 0 : delay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
