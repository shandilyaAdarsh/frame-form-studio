"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { EditorialTypography } from "@/components/geometry/EditorialTypography";
import type { SiteSettings } from "@/types/studio";

/**
 * HERO — THE COMPOSITION
 * Forest Charcoal (#172B28) editorial drafting composition with a framed,
 * cropped studio camera plate, geometric corner brackets, coordinate markers,
 * and terracotta framing around "IMPOSSIBLE".
 */
export function HeroSection({ settings }: { settings: SiteSettings }) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [0, 90]);
  const titleY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [0, 42]);

  useEffect(() => {
    if (prefersReduced || !frameRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-draw", {
        strokeDashoffset: 1,
        duration: 1.25,
        stagger: 0.1,
        ease: "power3.out",
      });
      gsap.from(".hero-meta-item", {
        opacity: 0,
        y: 10,
        duration: 0.65,
        stagger: 0.08,
        delay: 0.35,
        ease: "power3.out",
      });
    }, frameRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced || !sectionRef.current) return;
    const r = sectionRef.current.getBoundingClientRect();
    setPointer({
      x: ((e.clientX - r.left) / r.width - 0.5) * 12,
      y: ((e.clientY - r.top) / r.height - 0.5) * 8,
    });
  };

  return (
    <section
      ref={sectionRef}
      data-geo-theme="dark"
      onMouseMove={onMouseMove}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-forest pt-[74px] text-warmwhite"
    >
      {/* Subtle architectural drafting linework constructed specifically for Hero */}
      <div ref={frameRef} className="pointer-events-none absolute inset-0 z-[1]">
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          <line
            x1="0"
            y1="145"
            x2="1440"
            y2="145"
            stroke="#E9E2D4"
            strokeOpacity="0.14"
            strokeWidth="0.9"
            pathLength={1}
            strokeDasharray="1"
            className="hero-draw"
          />
          <line
            x1="0"
            y1="775"
            x2="1440"
            y2="775"
            stroke="#E9E2D4"
            strokeOpacity="0.14"
            strokeWidth="0.9"
            pathLength={1}
            strokeDasharray="1"
            className="hero-draw"
          />
          <circle
            cx="1120"
            cy="430"
            r="260"
            fill="none"
            stroke="#C56A45"
            strokeOpacity="0.28"
            strokeWidth="1"
            pathLength={1}
            strokeDasharray="1"
            className="hero-draw"
          />
          <rect
            x="835"
            y="185"
            width="520"
            height="505"
            fill="none"
            stroke="#E9E2D4"
            strokeOpacity="0.2"
            strokeWidth="1"
            pathLength={1}
            strokeDasharray="1"
            className="hero-draw"
          />
        </svg>
      </div>

      {/* Top coordinate rail */}
      <div className="relative z-[2] mx-auto flex w-full max-w-[1480px] items-center justify-between px-6 pt-8 md:px-10 md:pt-10">
        <p className="hero-meta-item ff-coord text-ivory/80">
          {settings.brand_name}
          <span className="mx-3 text-stone">/</span>
          <span className="text-stone">{settings.tagline}</span>
        </p>
        <p className="hero-meta-item ff-coord hidden text-ivory/70 sm:flex sm:items-center sm:gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden="true" />
          SYS.01 · {settings.availability_label}
        </p>
      </div>

      {/* Asymmetric Hero Editorial Grid: Monumental Type Left + Framed Studio Image Right */}
      <div className="relative z-[2] mx-auto my-auto grid w-full max-w-[1480px] grid-cols-1 items-center gap-12 px-6 py-12 md:px-10 lg:grid-cols-12 lg:gap-10">
        <motion.div style={{ y: titleY }} className="lg:col-span-7 space-y-8">
          <p className="ff-coord text-terracotta flex items-center gap-3">
            <span className="inline-block h-[1px] w-7 bg-terracotta" aria-hidden="true" />
            INDEX 00 — CREATIVE PRODUCTION &amp; DIGITAL DESIGN
          </p>

          <EditorialTypography
            as="h1"
            immediate
            lines={["WE MAKE IDEAS", "IMPOSSIBLE", "TO IGNORE."]}
            framedWords={["IMPOSSIBLE"]}
            frameTone="terracotta"
            className="ff-display text-[clamp(3rem,7.8vw,7.4rem)] font-black text-warmwhite"
            delay={0.08}
          />

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-7 pt-2 sm:flex-row sm:items-end sm:justify-between"
          >
            <p className="max-w-md border-l border-terracotta/70 pl-5 text-[15px] leading-relaxed text-ivory/82 md:text-base">
              {settings.hero_subcopy}
            </p>
          </motion.div>

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.54, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <MagneticButton
              href="/contact"
              variant="primary"
              cursorLabel="START"
              className="bg-terracotta text-warmwhite hover:bg-ivory hover:text-forest"
            >
              Start a Project
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </MagneticButton>
            <MagneticButton
              href="/work"
              variant="outline"
              cursorLabel="WORK"
              className="border-ivory/35 text-warmwhite hover:border-terracotta hover:text-terracotta"
            >
              Explore Our Work
            </MagneticButton>
          </motion.div>
        </motion.div>

        {/* Right — Deliberately Framed & Cropped Studio Cinema Composition */}
        <motion.div
          style={{ y: mediaY }}
          className="relative lg:col-span-5"
        >
          <div className="relative mx-auto max-w-[520px] lg:max-w-none">
            {/* Corner drafting brackets */}
            <span aria-hidden="true" className="absolute -left-3 -top-3 z-20 h-6 w-6 border-l-2 border-t-2 border-terracotta" />
            <span aria-hidden="true" className="absolute -bottom-3 -right-3 z-20 h-6 w-6 border-b-2 border-r-2 border-ivory/60" />

            <motion.div
              initial={prefersReduced ? { clipPath: "inset(0% 0% 0% 0%)" } : { clipPath: "inset(100% 0% 0% 0%)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
              transition={{ duration: prefersReduced ? 0 : 1.05, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="relative aspect-[4/5] w-full overflow-hidden border border-ivory/20 bg-graphite sm:aspect-[5/4] lg:aspect-[4/4.6]"
            >
              <motion.div
                animate={prefersReduced ? { x: 0, y: 0 } : { x: pointer.x * -0.75, y: pointer.y * -0.65 }}
                transition={{ type: "spring", stiffness: 75, damping: 24 }}
                className="relative h-full w-full"
              >
                <Image
                  src="/images/hero-cinema.jpg"
                  alt="Panavision Arri Alexa cinema camera in tungsten studio lighting"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="ff-hero-drift ff-photo-grade object-cover object-[56%_40%]"
                />
              </motion.div>

              {/* Subtle architectural cross-axis crop overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 border-[12px] border-forest/20"
              />
              <span className="absolute left-4 top-4 ff-coord bg-forest/80 px-2 py-1 text-ivory/90">
                FIG. 01 / STUDIO CAM
              </span>
              <span className="absolute bottom-4 right-4 ff-coord bg-forest/80 px-2 py-1 text-terracotta">
                16:9 · 24FPS
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Bottom coordinate rail & scroll cue */}
      <div className="relative z-[2] mx-auto flex w-full max-w-[1480px] items-end justify-between border-t border-ivory/15 px-6 py-5 md:px-10">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 ff-coord text-stone">
          <span>A1 / IDENTITY</span>
          <span>B2 / DIGITAL</span>
          <span>C3 / FILM &amp; MOTION</span>
          <span>D4 / CAMPAIGNS</span>
        </div>

        <a
          href="#statement"
          className="group inline-flex items-center gap-3 ff-coord text-ivory/80 hover:text-terracotta transition-colors"
          aria-label="Scroll to creative statement"
        >
          <span className="hidden sm:inline">Enter Grid</span>
          <motion.span
            animate={prefersReduced ? undefined : { y: [0, 4, 0] }}
            transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
            className="inline-flex h-7 w-7 items-center justify-center border border-ivory/30 transition-colors group-hover:border-terracotta"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.span>
        </a>
      </div>
    </section>
  );
}
