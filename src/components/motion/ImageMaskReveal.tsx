"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

export type RevealDirection = "up" | "left" | "right" | "diagonal" | "curtain";

interface ImageMaskRevealProps {
  children: ReactNode;
  className?: string;
  direction?: RevealDirection;
  delay?: number;
  immediate?: boolean;
}

const MASK_INITIAL: Record<RevealDirection, string> = {
  up: "inset(100% 0% 0% 0%)",
  left: "inset(0% 100% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
  diagonal: "polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%)",
  curtain: "inset(0% 50% 0% 50%)",
};

const MASK_FINAL: Record<RevealDirection, string> = {
  up: "inset(0% 0% 0% 0%)",
  left: "inset(0% 0% 0% 0%)",
  right: "inset(0% 0% 0% 0%)",
  diagonal: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
  curtain: "inset(0% 0% 0% 0%)",
};

export function ImageMaskReveal({
  children,
  className,
  direction = "up",
  delay = 0,
  immediate = false,
}: ImageMaskRevealProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(outerRef, { once: true, amount: 0.08 });
  const visible = immediate || Boolean(prefersReduced) || inView;

  return (
    <div ref={outerRef} className={cn("relative overflow-hidden", className)}>
      <motion.div
        className="h-full w-full will-change-transform"
        initial={
          prefersReduced
            ? { clipPath: MASK_FINAL[direction], opacity: 1 }
            : { clipPath: MASK_INITIAL[direction], opacity: 0.72 }
        }
        animate={
          visible
            ? { clipPath: MASK_FINAL[direction], opacity: 1 }
            : { clipPath: MASK_INITIAL[direction], opacity: 0.72 }
        }
        transition={{
          duration: prefersReduced ? 0 : 0.95,
          delay: prefersReduced ? 0 : delay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <motion.div
          className="h-full w-full"
          initial={prefersReduced ? { scale: 1 } : { scale: 1.08 }}
          animate={visible ? { scale: 1 } : { scale: 1.08 }}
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
  );
}
