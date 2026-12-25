"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Wordmark } from "./Wordmark";
import { cn } from "@/lib/utils/cn";

const NAV_LINKS = [
  { href: "/work", label: "Work", index: "01" },
  { href: "/services", label: "Services", index: "02" },
  { href: "/studio", label: "Studio", index: "03" },
  { href: "/contact", label: "Contact", index: "04" },
] as const;

export function SiteHeader({ availabilityLabel }: { availabilityLabel?: string }) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed left-0 right-0 top-0 z-[60] transition-all duration-300",
          scrolled
            ? "border-b border-ivory/15 bg-forest/92 backdrop-blur-md"
            : "border-b border-transparent bg-gradient-to-b from-forest/80 via-forest/35 to-transparent"
        )}
      >
        <div className="mx-auto flex h-[74px] max-w-[1480px] items-center justify-between px-6 md:px-10">
          <Wordmark animated />

          <nav aria-label="Primary" className="hidden items-center md:flex md:gap-6 lg:gap-9">
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "ff-mono-label group relative py-1 transition-colors whitespace-nowrap shrink-0",
                    active ? "text-warmwhite" : "text-ivory/72 hover:text-warmwhite"
                  )}
                  data-cursor="OPEN"
                >
                  <span className="mr-1.5 text-[9px] text-stone">{link.index}</span>
                  {link.label}
                  {active ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-terracotta"
                    />
                  ) : (
                    <span className="absolute -bottom-1 left-0 right-0 h-[1px] origin-right scale-x-0 bg-terracotta/80 transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/contact"
              className="group hidden items-center gap-2 border border-ivory/30 bg-ivory px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-forest uppercase transition-colors hover:border-terracotta hover:bg-terracotta hover:text-warmwhite whitespace-nowrap shrink-0 md:inline-flex"
              data-cursor="BRIEF"
            >
              Start a Project
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-10 w-10 items-center justify-center border border-ivory/25 text-warmwhite transition-colors hover:border-terracotta md:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={prefersReduced ? { opacity: 1 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={prefersReduced ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={prefersReduced ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[55] flex flex-col justify-between bg-forest px-6 pb-10 pt-28 md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col border-t border-ivory/15">
              {NAV_LINKS.map((link, idx) => {
                const active =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <motion.div
                    key={link.href}
                    initial={prefersReduced ? undefined : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + idx * 0.05, duration: 0.4 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-baseline justify-between border-b border-ivory/15 py-5"
                    >
                      <span
                        className={cn(
                          "ff-display text-4xl font-black",
                          active ? "text-terracotta" : "text-warmwhite"
                        )}
                      >
                        {link.label}
                      </span>
                      <span className="ff-mono-label text-stone">{link.index}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <div className="space-y-4">
              {availabilityLabel ? (
                <p className="ff-coord text-stone flex items-center gap-2">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-terracotta" />
                  {availabilityLabel}
                </p>
              ) : null}
              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center justify-center gap-2 bg-ivory px-6 py-4 font-mono text-[11px] font-semibold tracking-[0.15em] text-forest uppercase hover:bg-terracotta hover:text-warmwhite"
              >
                Start a Project
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="block text-center ff-coord text-stone hover:text-warmwhite pt-2"
              >
                Studio Console
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
