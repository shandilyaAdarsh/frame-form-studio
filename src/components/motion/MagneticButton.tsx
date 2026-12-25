"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  variant?: "primary" | "outline" | "ghost";
  className?: string;
  cursorLabel?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  className,
  cursorLabel = "SELECT",
  strength = 0.24,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setPos({
      x: (e.clientX - cx) * strength,
      y: (e.clientY - cy) * strength,
    });
  };

  const reset = () => setPos({ x: 0, y: 0 });

  const baseStyles = cn(
    "group relative inline-flex items-center justify-center gap-3 overflow-hidden px-6 py-3.5 font-mono text-[11px] font-medium tracking-[0.15em] uppercase transition-colors duration-300 whitespace-nowrap",
    variant === "primary" &&
      "bg-terracotta text-warmwhite hover:bg-ivory hover:text-forest",
    variant === "outline" &&
      "border border-ivory/30 text-warmwhite hover:border-terracotta hover:text-terracotta",
    variant === "ghost" &&
      "text-warmwhite hover:text-terracotta px-0 py-2",
    disabled && "opacity-50 pointer-events-none",
    className
  );

  const inner = (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 280, damping: 20, mass: 0.4 }}
      className="inline-flex"
    >
      {href ? (
        <Link href={href} className={baseStyles} data-cursor={cursorLabel}>
          <span className="relative z-10 inline-flex items-center gap-2.5">
            {children}
          </span>
        </Link>
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          className={baseStyles}
          data-cursor={cursorLabel}
        >
          <span className="relative z-10 inline-flex items-center gap-2.5">
            {children}
          </span>
        </button>
      )}
    </motion.div>
  );

  return inner;
}
