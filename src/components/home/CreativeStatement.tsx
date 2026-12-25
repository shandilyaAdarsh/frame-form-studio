"use client";

import { useRef } from "react";
import { motion, useInView, useScroll, useTransform, useReducedMotion } from "motion/react";

/**
 * CREATIVE STATEMENT — TYPOGRAPHIC STRUCTURE
 * Architectural Ivory (#E9E2D4) contrast chapter.
 * Persistent Living Geometry SVG adapts automatically underneath to dark Forest strokes.
 */
export function CreativeStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(triggerRef, { once: true, amount: 0.1 });
  const visible = Boolean(prefersReduced) || inView;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const driftA = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [18, -22]);
  const driftB = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [-14, 22]);

  return (
    <section
      id="statement"
      ref={sectionRef}
      data-geo-theme="light"
      className="relative overflow-hidden bg-ivory text-forest py-28 md:py-40"
    >
      <div ref={triggerRef} className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
        <div className="mb-14 flex flex-col justify-between gap-4 border-b border-forest/15 pb-5 sm:flex-row sm:items-center">
          <p className="ff-coord text-graphite">
            SEC.01 / TYPOGRAPHIC STRUCTURE
          </p>
          <p className="ff-coord text-terracotta">
            [ GRID RATIO 1.618 · MODULAR ]
          </p>
        </div>

        <h2 className="sr-only">
          Good design gets attention. Great ideas make it matter.
        </h2>

        <div aria-hidden="true" className="space-y-2.5 md:space-y-3.5">
          {/* Line 1 */}
          <div className="overflow-hidden pb-1">
            <motion.p
              style={{ x: driftA }}
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0.01, y: "56%" }}
              animate={visible ? { opacity: 1, y: "0%" } : { opacity: 0.01, y: "56%" }}
              transition={{ duration: prefersReduced ? 0 : 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="ff-display text-[clamp(2.15rem,6.4vw,6.2rem)] font-black text-forest"
            >
              GOOD DESIGN GETS
            </motion.p>
          </div>

          {/* Line 2 — Framed quietly by architectural hairline */}
          <div className="overflow-hidden pb-1 md:pl-[10%]">
            <motion.p
              style={{ x: driftB }}
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0.01, y: "56%" }}
              animate={visible ? { opacity: 1, y: "0%" } : { opacity: 0.01, y: "56%" }}
              transition={{ duration: prefersReduced ? 0 : 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="ff-display inline-block text-[clamp(2.15rem,6.4vw,6.2rem)] font-black text-forest/38"
            >
              ATTENTION.
            </motion.p>
          </div>

          {/* Line 3 */}
          <div className="overflow-hidden pb-1 md:pl-[3%]">
            <motion.p
              style={{ x: driftA }}
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0.01, y: "56%" }}
              animate={visible ? { opacity: 1, y: "0%" } : { opacity: 0.01, y: "56%" }}
              transition={{ duration: prefersReduced ? 0 : 0.85, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="ff-display text-[clamp(2.15rem,6.4vw,6.2rem)] font-black text-forest"
            >
              GREAT IDEAS
            </motion.p>
          </div>

          {/* Line 4 — Framed by moving terracotta architectural underline + full responsive width */}
          <div className="overflow-hidden pb-2 md:pl-[8%]">
            <motion.p
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0.01, y: "56%" }}
              animate={visible ? { opacity: 1, y: "0%" } : { opacity: 0.01, y: "56%" }}
              transition={{ duration: prefersReduced ? 0 : 0.85, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative inline-block max-w-full border border-terracotta px-3 py-1 ff-display text-[clamp(1.9rem,6vw,5.8rem)] font-black text-forest"
            >
              <span>MAKE IT MATTER.</span>
              <motion.span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[5px] origin-left bg-terracotta"
                initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
                animate={visible ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              />
            </motion.p>
          </div>
        </div>

        {/* Bottom coordinate thesis aligned on grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-forest/15 pt-8 md:grid-cols-12 md:items-end">
          <p className="ff-coord text-graphite md:col-span-4">
            STRUCTURE · PROPORTION · EXPRESSION
          </p>
          <p className="max-w-lg text-[15px] leading-relaxed text-forest/78 md:col-span-6 md:col-start-7">
            Every identity, campaign film, and digital flagship begins with a
            clear structural frame. We remove ornament until only conviction,
            proportion, and cultural momentum remain.
          </p>
        </div>
      </div>
    </section>
  );
}
