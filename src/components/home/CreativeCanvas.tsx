"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

type CanvasMode = "field" | "aperture" | "grid";

/**
 * Restored original optical-frame animation (CreativeCanvas).
 * Exact original aperture, tension-field, and vector-grid math with
 * rule-of-thirds viewfinder guides, styled seamlessly in the current
 * architectural geometric palette (Forest Charcoal #172B28, Architectural
 * Ivory #E9E2D4, Terracotta #C56A45, Stone Grey #A9A99A).
 */
export function CreativeCanvas({ embedded = false }: { embedded?: boolean }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });
  const visibleRef = useRef(true);
  const prefersReduced = useReducedMotion();
  const [mode, setMode] = useState<CanvasMode>("aperture");
  const modeRef = useRef<CanvasMode>("aperture");

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = sectionRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let time = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.07;
      p.y += (p.ty - p.y) * 0.07;
      const px = p.x * width;
      const py = p.y * height;

      // Forest Charcoal (#172B28) ground aligned with the existing theme
      ctx.fillStyle = "#172B28";
      ctx.fillRect(0, 0, width, height);

      // Rule-of-thirds camera viewfinder guides (Architectural Ivory)
      ctx.strokeStyle = "rgba(233,226,212,0.12)";
      ctx.lineWidth = 1;
      for (const ratio of [1 / 3, 2 / 3]) {
        ctx.beginPath();
        ctx.moveTo(width * ratio, 0);
        ctx.lineTo(width * ratio, height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, height * ratio);
        ctx.lineTo(width, height * ratio);
        ctx.stroke();
      }

      const active = modeRef.current;

      if (active === "aperture") {
        const maxR = Math.min(width, height) * 0.5;
        for (let i = 1; i <= 14; i++) {
          const frac = i / 14;
          const ox = (px - width / 2) * frac * 0.38;
          const oy = (py - height / 2) * frac * 0.38;
          const breath = prefersReduced ? 0 : Math.sin(time * 0.9 - i * 0.3) * 4;
          ctx.beginPath();
          ctx.arc(width / 2 + ox, height / 2 + oy, frac * maxR + breath, 0, Math.PI * 2);
          ctx.strokeStyle =
            i === 9
              ? "rgba(197,106,69,0.82)"
              : `rgba(233,226,212,${0.09 + frac * 0.24})`;
          ctx.lineWidth = i === 9 ? 1.4 : 0.85;
          ctx.stroke();
        }
      } else if (active === "field") {
        const rows = 12;
        const cols = 26;
        for (let r = 0; r <= rows; r++) {
          ctx.beginPath();
          for (let c = 0; c <= cols; c++) {
            const bx = (c / cols) * width;
            const by = (r / rows) * height;
            const dx = bx - px;
            const dy = by - py;
            const dist = Math.hypot(dx, dy);
            const pull = Math.exp(-(dist * dist) / (width * width * 0.06));
            const wave = prefersReduced ? 0 : Math.sin(c * 0.3 + time * 0.85 + r * 0.4) * 7;
            const x = bx + (dx / (dist + 50)) * pull * -24;
            const y = by + wave + (dy / (dist + 50)) * pull * -48;
            if (c === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          const near = Math.abs((r / rows) * height - py) < height * 0.07;
          ctx.strokeStyle = near ? "rgba(197,106,69,0.78)" : "rgba(233,226,212,0.2)";
          ctx.lineWidth = near ? 1.3 : 0.85;
          ctx.stroke();
        }
      } else {
        const step = Math.max(38, Math.min(58, Math.floor(width / 20)));
        for (let gx = step / 2; gx < width; gx += step) {
          for (let gy = step / 2; gy < height; gy += step) {
            const dx = px - gx;
            const dy = py - gy;
            const dist = Math.hypot(dx, dy);
            const angle = Math.atan2(dy, dx);
            const inf = Math.exp(-(dist * dist) / (width * width * 0.05));
            const len = 6 + inf * 14;
            ctx.strokeStyle =
              inf > 0.4
                ? `rgba(197,106,69,${0.38 + inf * 0.56})`
                : `rgba(233,226,212,${0.16 + inf * 0.28})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(gx - Math.cos(angle) * len * 0.5, gy - Math.sin(angle) * len * 0.5);
            ctx.lineTo(gx + Math.cos(angle) * len * 0.5, gy + Math.sin(angle) * len * 0.5);
            ctx.stroke();
          }
        }
      }
    };

    const tick = () => {
      if (!visibleRef.current) {
        rafId = 0;
        return;
      }
      time += 0.02;
      drawFrame();
      if (!prefersReduced) rafId = window.requestAnimationFrame(tick);
    };

    resize();
    drawFrame();

    const obs = new IntersectionObserver(
      (entries) => {
        visibleRef.current = Boolean(entries[0]?.isIntersecting);
        if (visibleRef.current && !rafId && !prefersReduced) {
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );
    obs.observe(container);
    if (!prefersReduced) rafId = window.requestAnimationFrame(tick);

    const onResize = () => {
      resize();
      if (prefersReduced) drawFrame();
    };
    window.addEventListener("resize", onResize);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReduced, mode]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointerRef.current.tx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    pointerRef.current.ty = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
  };

  const inner = (
    <div ref={sectionRef} className={cn(!embedded && "relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10")}>
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-ivory/15 pb-6 md:flex-row md:items-end">
        <div>
          <p className="ff-coord text-terracotta mb-3">
            ORIGINAL WORK / OPTICAL FRAME
          </p>
          <h3 className="ff-display text-[clamp(1.9rem,4vw,3.6rem)] font-black text-warmwhite">
            OPTICAL FRAME STUDY
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          {(
            [
              { id: "aperture", label: "Aperture" },
              { id: "field", label: "Tension Field" },
              { id: "grid", label: "Vector Grid" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={cn(
                "ff-coord pb-1 border-b transition-colors",
                mode === item.id
                  ? "border-terracotta text-warmwhite"
                  : "border-transparent text-stone hover:text-warmwhite"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute -left-2 -top-2 z-20 h-4 w-4 border-l border-t border-terracotta/85" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-2 -right-2 z-20 h-4 w-4 border-b border-r border-ivory/55" />

        <div
          onPointerMove={onMove}
          onPointerLeave={() => {
            pointerRef.current.tx = 0.5;
            pointerRef.current.ty = 0.5;
          }}
          className="relative aspect-[16/9] w-full overflow-hidden border border-ivory/20 bg-forest md:aspect-[21/8]"
          data-cursor="MOVE"
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full"
            aria-label="Original optical-frame interactive canvas responding to pointer movement"
          />

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <p className="ff-display text-[clamp(1.6rem,4vw,3.7rem)] font-black text-warmwhite/90">
              FRAME × MOTION × FORM
            </p>
            <p className="ff-coord text-stone mt-3">
              Move pointer to shift the optical plane
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (embedded) {
    return <div className="pt-24 md:pt-32">{inner}</div>;
  }

  return (
    <section
      id="creative-canvas"
      data-geo-theme="dark"
      className="relative border-t border-ivory/15 bg-forest py-24 md:py-32"
    >
      {inner}
    </section>
  );
}
