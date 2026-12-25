"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { ServiceItem } from "@/types/studio";
import { cn } from "@/lib/utils/cn";

/**
 * SERVICES — MODULAR INDEX
 * Architectural Ivory (#E9E2D4) chapter with oversized numerals, crisp hairline
 * dividing rules, terracotta active states, smooth expandable descriptions, and
 * geometrically bracketed preview photography.
 */
export function ServiceAccordion({
  services,
  showSectionHeading = true,
  initialOpenIndex = 0,
  theme = "light",
}: {
  services: ServiceItem[];
  showSectionHeading?: boolean;
  initialOpenIndex?: number;
  theme?: "light" | "dark";
}) {
  const [activeIdx, setActiveIdx] = useState<number>(initialOpenIndex);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const prefersReduced = useReducedMotion();

  const isLight = theme === "light";
  const previewIdx = hoveredIdx !== null ? hoveredIdx : activeIdx >= 0 ? activeIdx : 0;
  const activeService = services[previewIdx] || services[0];

  const getTypeParam = (code: string) =>
    code === "01"
      ? "Branding"
      : code === "02"
      ? "Website / Digital Product"
      : code === "03"
      ? "Video Production"
      : code === "04"
      ? "Social Media Campaign"
      : "Creative Strategy";

  return (
    <section
      id="services"
      data-geo-theme={theme}
      className={cn(
        "relative py-28 md:py-40",
        isLight ? "bg-ivory text-forest" : "bg-forest text-warmwhite"
      )}
    >
      <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
        {showSectionHeading ? (
          <div
            className={cn(
              "mb-16 flex flex-col justify-between gap-6 border-b pb-8 md:flex-row md:items-end",
              isLight ? "border-forest/15" : "border-ivory/15"
            )}
          >
            <div>
              <p className="ff-coord text-terracotta mb-4">
                SEC.03 / MODULAR INDEX
              </p>
              <h2
                className={cn(
                  "ff-display text-[clamp(2.4rem,6vw,5.4rem)] font-black",
                  isLight ? "text-forest" : "text-warmwhite"
                )}
              >
                FIVE DISCIPLINES.<br />
                ONE SYSTEM.
              </h2>
            </div>
            <Link
              href="/services"
              className={cn(
                "ff-coord ff-link-underline",
                isLight ? "text-forest hover:text-terracotta" : "text-warmwhite hover:text-terracotta"
              )}
              data-cursor="OPEN"
            >
              Full index
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start">
          {/* Modular index rows */}
          <div
            className={cn(
              "lg:col-span-7 border-t",
              isLight ? "border-forest/15" : "border-ivory/15"
            )}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {services.map((service, idx) => {
              const isOpen = activeIdx === idx;
              const isHot = hoveredIdx === idx || isOpen;

              return (
                <div
                  key={service.id}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className={cn(
                    "border-b transition-colors duration-300",
                    isLight ? "border-forest/15" : "border-ivory/15"
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActiveIdx(isOpen ? -1 : idx)}
                    className="group flex w-full items-center justify-between gap-4 py-7 text-left md:py-8"
                    data-cursor={isOpen ? "CLOSE" : "VIEW"}
                  >
                    <div className="flex items-baseline gap-6 md:gap-9">
                      <span
                        className={cn(
                          "ff-display text-2xl md:text-3xl font-black tabular-nums transition-colors duration-300",
                          isHot ? "text-terracotta" : isLight ? "text-forest/35" : "text-ivory/35"
                        )}
                      >
                        {service.code}
                      </span>
                      <div>
                        <h3
                          className={cn(
                            "ff-display text-[clamp(1.45rem,3vw,2.7rem)] font-black transition-transform duration-300",
                            isHot ? "translate-x-1.5" : "",
                            isLight
                              ? isHot
                                ? "text-forest"
                                : "text-forest/70"
                              : isHot
                              ? "text-warmwhite"
                              : "text-ivory/75"
                          )}
                        >
                          {service.title}
                        </h3>
                        {!isOpen ? (
                          <p
                            className={cn(
                              "mt-2 max-w-md text-sm",
                              isLight ? "text-forest/65" : "text-stone"
                            )}
                          >
                            {service.summary}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <ArrowUpRight
                      className={cn(
                        "h-5 w-5 shrink-0 transition-all duration-300",
                        isOpen
                          ? "rotate-90 text-terracotta"
                          : isLight
                          ? "text-forest/40 group-hover:text-terracotta group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          : "text-ivory/40 group-hover:text-terracotta group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key="details"
                        initial={
                          prefersReduced
                            ? { opacity: 1, height: "auto" }
                            : { opacity: 0, height: 0 }
                        }
                        animate={{ opacity: 1, height: "auto" }}
                        exit={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0, height: 0 }
                        }
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-7 pb-9 pl-12 md:pl-[76px]">
                          <p
                            className={cn(
                              "max-w-xl text-[15px] leading-relaxed",
                              isLight ? "text-forest/80" : "text-ivory/80"
                            )}
                          >
                            {service.description}
                          </p>

                          <div className="grid grid-cols-1 gap-8 pt-1 sm:grid-cols-2">
                            <div>
                              <p className="ff-coord text-graphite mb-3">
                                Deliverables
                              </p>
                              <ul
                                className={cn(
                                  "space-y-2 text-sm",
                                  isLight ? "text-forest/75" : "text-ivory/75"
                                )}
                              >
                                {service.deliverables.map((item) => (
                                  <li key={item} className="flex items-start gap-2.5">
                                    <span
                                      className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-terracotta"
                                      aria-hidden="true"
                                    />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div
                              className={cn(
                                "flex flex-col justify-between gap-5 border-l pl-6",
                                isLight ? "border-forest/15" : "border-ivory/15"
                              )}
                            >
                              <div>
                                <p className="ff-coord text-graphite mb-2">
                                  Built For
                                </p>
                                <p
                                  className={cn(
                                    "text-sm leading-relaxed",
                                    isLight ? "text-forest/70" : "text-stone"
                                  )}
                                >
                                  {service.ideal_for}
                                </p>
                              </div>
                              <Link
                                href={`/contact?type=${encodeURIComponent(getTypeParam(service.code))}`}
                                className="ff-coord inline-flex items-center gap-2 text-terracotta underline decoration-terracotta/50 underline-offset-4 hover:opacity-75 transition-opacity"
                              >
                                Discuss {service.short_title}
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Sticky preview plate framed with architectural drafting corners */}
          <div className="hidden lg:col-span-5 lg:block lg:sticky lg:top-28">
            {activeService && activeService.media_image ? (
              <div className="relative space-y-4">
                <div className="relative">
                  <span aria-hidden="true" className="absolute -left-2.5 -top-2.5 z-10 h-5 w-5 border-l border-t border-terracotta" />
                  <span aria-hidden="true" className="absolute -bottom-2.5 -right-2.5 z-10 h-5 w-5 border-b border-r border-forest/50" />

                  <div className="relative aspect-[4/5] w-full overflow-hidden border border-forest/15 bg-forest">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeService.id}
                        initial={
                          prefersReduced
                            ? { opacity: 1 }
                            : { clipPath: "inset(0% 100% 0% 0%)", opacity: 0.4 }
                        }
                        animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0.2 }}
                        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        className="relative h-full w-full"
                      >
                        <Image
                          src={activeService.media_image}
                          alt={activeService.media_alt}
                          fill
                          sizes="38vw"
                          className="ff-photo-grade object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div
                  className={cn(
                    "flex items-baseline justify-between border-t pt-3",
                    isLight ? "border-forest/15" : "border-ivory/15"
                  )}
                >
                  <p className="ff-coord text-graphite">
                    {activeService.code} — {activeService.accent_note}
                  </p>
                  <p className="ff-coord text-terracotta">
                    {activeService.short_title}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
