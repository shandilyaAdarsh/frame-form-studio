"use client";

import { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { cn } from "@/lib/utils/cn";

const PROCESS_STEPS = [
  {
    code: "01",
    title: "DISCOVER",
    subtitle: "Define the frame",
    description:
      "We interrogate the brief, brand, audience, and cultural terrain. Every enduring composition begins by naming the true tension worth solving.",
    outputs: ["Discovery sprint", "Category & visual audit", "Creative brief"],
  },
  {
    code: "02",
    title: "DEFINE",
    subtitle: "Establish structure",
    description:
      "We construct the creative direction, narrative geometry, typographic grid, and motion rules before committing a single frame to production.",
    outputs: ["Creative direction deck", "Visual & verbal system", "Production roadmap"],
  },
  {
    code: "03",
    title: "CREATE",
    subtitle: "Assemble modules",
    description:
      "Design, engineering, film direction, and motion choreography unfold in tight sprints — aligning every edge, light plane, and interaction.",
    outputs: ["Design & interactive builds", "Film / motion sequences", "Prototype reviews"],
  },
  {
    code: "04",
    title: "DELIVER",
    subtitle: "Lock composition",
    description:
      "Final assets are engineered, tested, documented, and handed off cleanly — shipping sharp, fast, and unmistakable across every screen.",
    outputs: ["Production launch", "Design & asset kits", "Performance QA"],
  },
] as const;

/**
 * CREATIVE PROCESS — THE DESIGN SYSTEM
 * Deep Graphite (#252A28) chapter pairing 4 sequential stages with a live
 * architectural SVG diagram that constructs itself progressively with scroll.
 */
export function ProcessTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 55%"],
  });

  const railScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [1, 1] : [0.05, 1]
  );

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const idx = Math.min(
      PROCESS_STEPS.length - 1,
      Math.max(0, Math.floor(latest * PROCESS_STEPS.length))
    );
    if (idx !== active) setActive(idx);
  });

  return (
    <section
      id="process"
      ref={sectionRef}
      data-geo-theme="dark"
      className="relative bg-graphite text-warmwhite py-28 md:py-40"
    >
      <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
        <div className="mb-16 grid grid-cols-1 gap-10 border-b border-ivory/15 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="ff-coord text-terracotta mb-4">
              SEC.04 / THE DESIGN SYSTEM
            </p>
            <h2 className="ff-display text-[clamp(2.3rem,5.8vw,5.2rem)] font-black text-warmwhite">
              HOW AN IDEA<br />
              BECOMES FORM.
            </h2>
          </div>

          {/* Live Geometric Construction Diagram reflecting active stage 01→04 */}
          <div className="lg:col-span-4 flex items-center justify-between gap-6 lg:justify-end">
            <svg
              viewBox="0 0 160 120"
              className="h-24 w-32 shrink-0 border border-ivory/15 bg-forest/70"
              aria-hidden="true"
            >
              {/* Stage 01: Outer Frame */}
              <motion.rect
                x="18"
                y="16"
                width="124"
                height="88"
                fill="none"
                stroke="#E9E2D4"
                strokeWidth="1.2"
                initial={{ pathLength: 0.25 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Stage 02: Structural Subdivisions */}
              <motion.path
                d="M 80 16 L 80 104 M 18 60 L 142 60"
                stroke="#A9A99A"
                strokeWidth="0.9"
                initial={{ opacity: 0.15 }}
                animate={{ opacity: active >= 1 ? 0.9 : 0.15 }}
                transition={{ duration: 0.45 }}
              />
              {/* Stage 03: Intersecting Circle & Quarter Modules */}
              <motion.circle
                cx="80"
                cy="60"
                r="28"
                fill="none"
                stroke="#C56A45"
                strokeWidth="1.3"
                initial={{ scale: 0.6, opacity: 0.15 }}
                animate={{
                  scale: active >= 2 ? 1 : 0.6,
                  opacity: active >= 2 ? 1 : 0.15,
                }}
                style={{ transformOrigin: "80px 60px" }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Stage 04: Locked Terracotta Node & Diagonal */}
              <motion.path
                d="M 18 104 L 142 16"
                stroke="#C56A45"
                strokeWidth="1"
                strokeDasharray="4 3"
                initial={{ opacity: 0 }}
                animate={{ opacity: active >= 3 ? 0.95 : 0 }}
                transition={{ duration: 0.4 }}
              />
              <motion.rect
                x="74"
                y="54"
                width="12"
                height="12"
                fill="#C56A45"
                initial={{ scale: 0 }}
                animate={{ scale: active >= 3 ? 1 : 0 }}
                style={{ transformOrigin: "80px 60px" }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>

            <div className="text-right">
              <p className="ff-coord text-stone mb-1">Stage Active</p>
              <p className="ff-display text-5xl font-black text-terracotta tabular-nums">
                0{active + 1}
              </p>
            </div>
          </div>
        </div>

        {/* Continuous terracotta connecting progress rail */}
        <div className="relative mb-12 h-[1px] w-full bg-ivory/15">
          <motion.div
            style={{ scaleX: railScale }}
            className="absolute inset-y-[-1px] left-0 right-0 origin-left bg-terracotta"
          />
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {PROCESS_STEPS.map((step, idx) => {
            const reached = idx <= active;
            const current = idx === active;
            return (
              <button
                key={step.code}
                type="button"
                onClick={() => setActive(idx)}
                className={cn(
                  "group relative flex h-full flex-col justify-between border-t pt-7 text-left transition-colors duration-300",
                  current
                    ? "border-terracotta"
                    : reached
                    ? "border-ivory/50"
                    : "border-ivory/15 hover:border-ivory/40"
                )}
                data-cursor={`STEP ${step.code}`}
              >
                <div>
                  <div className="mb-8 flex items-center justify-between">
                    <span
                      className={cn(
                        "ff-display text-3xl font-black tabular-nums transition-colors duration-300",
                        current
                          ? "text-terracotta"
                          : reached
                          ? "text-warmwhite"
                          : "text-ivory/30"
                      )}
                    >
                      {step.code}
                    </span>
                    <span
                      className={cn(
                        "ff-coord transition-colors",
                        current ? "text-warmwhite" : "text-stone"
                      )}
                    >
                      {step.subtitle}
                    </span>
                  </div>

                  <h3
                    className={cn(
                      "ff-display text-2xl font-black transition-colors md:text-[1.85rem]",
                      reached ? "text-warmwhite" : "text-ivory/55"
                    )}
                  >
                    {step.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-ivory/70">
                    {step.description}
                  </p>
                </div>

                <ul className="mt-8 space-y-2 border-t border-ivory/15 pt-5">
                  {step.outputs.map((out) => (
                    <li
                      key={out}
                      className={cn(
                        "ff-coord transition-colors",
                        reached ? "text-ivory/80" : "text-stone"
                      )}
                    >
                      {out}
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
