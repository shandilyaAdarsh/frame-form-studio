"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GridSystem } from "./GridSystem";
import { FrameConstruction } from "./FrameConstruction";
import { CirclePath } from "./CirclePath";
import { ModularGeometry } from "./ModularGeometry";

gsap.registerPlugin(ScrollTrigger);

/**
 * THE LIVING GEOMETRY SYSTEM — Single Persistent Application-Level Layer.
 *
 * Stays continuously mounted at `fixed inset-0` across all sections after the
 * hero, evolving mathematically with scroll progress via GSAP ScrollTrigger.
 * - Never resets between sections.
 * - Adapts stroke polarity automatically when scrolling over light Architectural
 *   Ivory (#E9E2D4) vs dark Forest Charcoal (#172B28) sections.
 * - Renders statically for `prefers-reduced-motion`.
 * - Simplifies cleanly on mobile viewports & hides on `/admin` for focused CMS work.
 */
export function GeometricBackground() {
  const pathname = usePathname();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [isLightSection, setIsLightSection] = useState(false);

  const isAdminRoute = pathname.startsWith("/admin");

  // Detect active light/dark section beneath viewport center to adapt stroke contrast smoothly
  useEffect(() => {
    if (isAdminRoute || typeof window === "undefined") return;

    const updateThemeUnderCenter = () => {
      const centerY = window.innerHeight * 0.5;
      const themed = Array.from(
        document.querySelectorAll<HTMLElement>("[data-geo-theme]")
      );
      let isLight = false;
      for (const el of themed) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= centerY && rect.bottom >= centerY) {
          isLight = el.dataset.geoTheme === "light";
        }
      }
      setIsLightSection(isLight);
    };

    updateThemeUnderCenter();
    window.addEventListener("scroll", updateThemeUnderCenter, { passive: true });
    window.addEventListener("resize", updateThemeUnderCenter, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateThemeUnderCenter);
      window.removeEventListener("resize", updateThemeUnderCenter);
    };
  }, [pathname, isAdminRoute]);

  // One continuous scroll-driven geometric construction & recomposition timeline
  useEffect(() => {
    if (isAdminRoute || !svgRef.current || typeof window === "undefined") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(".geo-draw", { strokeDasharray: 1, strokeDashoffset: 0 });
      gsap.set(wrapperRef.current, { opacity: 0.72 });
      return;
    }

    const ctx = gsap.context(() => {
      // Initialize drawable SVG paths for crisp architectural line drawing
      gsap.set(".geo-draw", {
        strokeDasharray: 1,
        strokeDashoffset: 0.82,
      });

      // Fade in smoothly from faint presence during Hero into full living clarity below Hero
      gsap.fromTo(
        wrapperRef.current,
        { opacity: 0.34 },
        {
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "900px top",
            scrub: 0.7,
          },
        }
      );

      // Single continuous master ScrollTrigger across the entire document height
      const master = gsap.timeline({
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.9,
        },
      });

      // Phase 1 — Frame Construction & Datum Extension
      master
        .to(".geo-draw", { strokeDashoffset: 0, duration: 0.4, stagger: 0.03, ease: "none" }, 0)
        .to(".geo-frame-primary", { x: 46, y: -18, duration: 0.5, ease: "none" }, 0)
        .to(".geo-frame-tall", { y: 42, scaleY: 0.92, transformOrigin: "center top", duration: 0.55, ease: "none" }, 0.05)

        // Phase 2 — Circular Geometry Evolution & Arc Rotation
        .to(".geo-arc-stack", { rotation: -68, duration: 1, ease: "none" }, 0)
        .to(".geo-arc-stack-b", { rotation: 54, x: -34, duration: 1, ease: "none" }, 0.08)
        .to(".geo-main-circle", { x: -85, y: 28, scale: 1.12, duration: 0.65, ease: "none" }, 0.1)
        .to(".geo-terracotta-disc", { x: 240, y: 120, scale: 0.86, duration: 0.8, ease: "none" }, 0.12)
        .to(".geo-orbit-ring", { rotation: 165, x: 90, duration: 1, ease: "none" }, 0)

        // Phase 3 — Modular Transformation & Diagonal Alignment
        .to(".geo-frame-square", { rotation: 45, transformOrigin: "center center", x: 110, y: 65, duration: 0.75, ease: "none" }, 0.2)
        .to(".geo-diagonal-axis", { rotation: -16, transformOrigin: "720px 450px", duration: 0.85, ease: "none" }, 0.15)
        .to(".geo-step-cells", { x: 160, y: 95, duration: 0.9, ease: "none" }, 0.15)
        .to(".geo-quarter-tiles", { x: -120, y: -85, rotation: 12, transformOrigin: "630px 600px", duration: 0.85, ease: "none" }, 0.22)
        .to(".geo-circle-matrix", { x: 260, y: -110, duration: 0.8, ease: "none" }, 0.25)
        .to(".geo-dot-matrix", { x: -180, y: 220, duration: 0.9, ease: "none" }, 0.18)
        .to(".geo-graduated-lines", { x: 48, duration: 1, ease: "none" }, 0)

        // Phase 4 — Subtle Recomposition & Retraction toward Footer
        .to(".geo-main-circle", { x: 60, y: -24, scale: 0.92, duration: 0.35, ease: "none" }, 0.68)
        .to(".geo-frame-primary", { x: -24, y: 14, duration: 0.35, ease: "none" }, 0.68)
        .to(".geo-fine-mesh", { x: -95, y: 40, duration: 0.55, ease: "none" }, 0.45);
    }, wrapperRef);

    // Pause subtle GSAP ticker updates cleanly when document tab is hidden
    const onVisibility = () => {
      if (document.hidden) gsap.globalTimeline.pause();
      else gsap.globalTimeline.resume();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      ctx.revert();
    };
  }, [pathname, isAdminRoute]);

  if (isAdminRoute) return null;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden transition-opacity duration-500"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full transition-colors duration-700"
      >
        <GridSystem isLight={isLightSection} />
        <g className="hidden md:block">
          <ModularGeometry isLight={isLightSection} />
        </g>
        <FrameConstruction isLight={isLightSection} />
        <CirclePath isLight={isLightSection} />
      </svg>
    </div>
  );
}
