"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

/**
 * Architectural modular shutter transition between portfolio index and case study.
 */
export function GeometricTransition({
  href,
  title,
  children,
  className,
}: {
  href: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [active, setActive] = useState(false);

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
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
    setActive(true);
    window.setTimeout(() => {
      router.push(href);
    }, 380);
  };

  return (
    <>
      <a href={href} onClick={onClick} className={className} data-cursor="VIEW">
        {children}
      </a>

      <AnimatePresence>
        {active ? (
          <motion.div
            aria-hidden="true"
            initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-forest text-warmwhite"
          >
            <div className="border border-ivory/30 px-10 py-8 text-center">
              <p className="ff-coord text-terracotta mb-3">OPENING STUDY</p>
              <p className="ff-display text-3xl md:text-5xl font-black text-warmwhite">
                {title}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
