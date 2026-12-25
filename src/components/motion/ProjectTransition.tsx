"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

interface ProjectTransitionProps {
  href: string;
  title: string;
  children: ReactNode;
  className?: string;
}

/**
 * Provides a brief, cinematic obsidian wipe transition when opening a case study.
 * Never blocks navigation when reduced motion is enabled.
 */
export function ProjectTransition({
  href,
  title,
  children,
  className,
}: ProjectTransitionProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [transitioning, setTransitioning] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      prefersReduced
    ) {
      return;
    }
    e.preventDefault();
    setTransitioning(true);
    window.setTimeout(() => {
      router.push(href);
    }, 340);
  };

  return (
    <>
      <a
        href={href}
        onClick={handleClick}
        className={className}
        data-cursor="VIEW"
      >
        {children}
      </a>

      <AnimatePresence>
        {transitioning ? (
          <motion.div
            aria-hidden="true"
            initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-obsidian"
          >
            <div className="text-center">
              <p className="ff-mono-label text-lime mb-3">OPENING CASE STUDY</p>
              <p className="ff-display text-4xl md:text-6xl text-ivory">{title}</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
