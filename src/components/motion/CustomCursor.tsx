"use client";

import { useEffect, useState } from "react";
import { motion, useSpring, useReducedMotion } from "motion/react";

export function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);

  const x = useSpring(-100, { stiffness: 460, damping: 32, mass: 0.4 });
  const y = useSpring(-100, { stiffness: 460, damping: 32, mass: 0.4 });

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine) and (hover: hover)");
    if (!finePointer.matches) return;

    setEnabled(true);
    document.body.classList.add("ff-has-custom-cursor");

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      if (!visible) setVisible(true);

      const target = (e.target as HTMLElement | null)?.closest(
        "[data-cursor], a, button, [role='button']"
      ) as HTMLElement | null;

      if (target) {
        setLabel(target.getAttribute("data-cursor") || null);
        setHovered(true);
      } else {
        setLabel(null);
        setHovered(false);
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      document.body.classList.remove("ff-has-custom-cursor");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [prefersReduced, visible, x, y]);

  if (!enabled || prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden md:block"
      style={{ x, y }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.15 }}
    >
      <motion.div
        className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
        animate={{
          width: label ? 76 : hovered ? 36 : 10,
          height: label ? 76 : hovered ? 36 : 10,
          backgroundColor: label
            ? "rgba(197, 106, 69, 0.96)"
            : hovered
            ? "rgba(233, 226, 212, 0.14)"
            : "rgba(197, 106, 69, 1)",
          borderWidth: hovered && !label ? 1 : 0,
          borderColor: "rgba(233, 226, 212, 0.72)",
        }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        {label ? (
          <span className="font-mono text-[9px] font-semibold tracking-[0.14em] text-warmwhite uppercase">
            {label}
          </span>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
