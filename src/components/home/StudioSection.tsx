"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { GeometricImageReveal } from "@/components/geometry/GeometricImageReveal";
import { EditorialTypography } from "@/components/geometry/EditorialTypography";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import type { SiteSettings } from "@/types/studio";

const PRINCIPLES = [
  {
    num: "01",
    title: "Structure enables freedom",
    body: "A disciplined grid does not restrict creativity — it gives every bold decision, crop, and transition architectural weight.",
  },
  {
    num: "02",
    title: "Craft at every scale",
    body: "The spacing on a 10px coordinate label matters as much as the silhouette of an opening frame.",
  },
  {
    num: "03",
    title: "Strategy meets cinema",
    body: "Commercial clarity and fearless art direction moving at the same measured tempo.",
  },
];

/**
 * STUDIO — THE GRID IN PRACTICE
 * Architectural Ivory (#E9E2D4) editorial spread with geometrically masked
 * studio photography and crisp rule-separated principles.
 */
export function StudioSection({ settings }: { settings: SiteSettings }) {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const shift = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [16, -20]);

  return (
    <section
      id="studio"
      ref={ref}
      data-geo-theme="light"
      className="relative bg-ivory text-forest py-28 md:py-40"
    >
      <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
        <div className="mb-16 flex flex-col justify-between gap-6 border-b border-forest/15 pb-5 sm:flex-row sm:items-center">
          <p className="ff-coord text-terracotta">
            SEC.05 / THE GRID IN PRACTICE
          </p>
          <Link
            href="/studio"
            className="ff-coord ff-link-underline text-forest hover:text-terracotta"
          >
            About the studio
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 space-y-12">
            <EditorialTypography
              as="h2"
              lines={["WE BELIEVE", "THE DETAILS ARE", "THE DIFFERENCE."]}
              framedWords={["DETAILS"]}
              frameTone="forest"
              className="ff-display text-[clamp(2.4rem,5.8vw,5.4rem)] font-black text-forest"
            />

            <motion.p
              style={{ x: shift }}
              className="max-w-xl text-lg leading-relaxed text-forest/80 md:text-xl will-change-transform"
            >
              {settings.brand_name} operates where Swiss graphic discipline,
              independent film thinking, and modern digital engineering intersect.
            </motion.p>

            <div className="border-t border-forest/15">
              {PRINCIPLES.map((p) => (
                <div
                  key={p.num}
                  className="grid grid-cols-12 gap-4 border-b border-forest/15 py-6"
                >
                  <span className="col-span-2 ff-coord text-terracotta pt-1">
                    {p.num}
                  </span>
                  <h3 className="col-span-10 sm:col-span-4 font-display text-lg font-bold tracking-tight text-forest">
                    {p.title}
                  </h3>
                  <p className="col-span-12 sm:col-span-6 text-sm leading-relaxed text-forest/75">
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <GeometricImageReveal mode="horizontal" bracketColor="terracotta">
              <ParallaxImage
                src="/images/studio-camera.jpg"
                alt="Analog 35mm Minolta camera and 50mm f/1.7 lens on dark reflective surface"
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="aspect-[16/10] w-full border border-forest/15 bg-forest"
                imgClassName="ff-photo-grade"
                offset={22}
              />
            </GeometricImageReveal>

            <div className="grid grid-cols-12 gap-5 items-end">
              <div className="col-span-8">
                <GeometricImageReveal mode="vertical" delay={0.14} bracketColor="forest">
                  <ParallaxImage
                    src="/images/studio-architecture.jpg"
                    alt="Soaring museum atrium with geometric skylight shadows"
                    sizes="(max-width: 1024px) 66vw, 28vw"
                    className="aspect-[4/5] w-full border border-forest/15 bg-forest"
                    imgClassName="ff-photo-grade"
                    offset={18}
                  />
                </GeometricImageReveal>
              </div>
              <p className="col-span-4 ff-coord text-forest/65 pb-2 leading-relaxed">
                FIG. 02 /<br />
                LIGHT, FORM<br />
                &amp; PROPORTION
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
