import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSiteSettings } from "@/lib/data/repository";
import { PageTransition } from "@/components/motion/PageTransition";
import { GeometricImageReveal } from "@/components/geometry/GeometricImageReveal";
import { EditorialTypography } from "@/components/geometry/EditorialTypography";
import { ParallaxImage } from "@/components/motion/ParallaxImage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Philosophy",
  description:
    "How FRAME / FORM approaches creativity, architectural grid discipline, film thinking, and digital engineering.",
};

const PILLARS = [
  {
    code: "01",
    title: "Independent by intention",
    text: "We work lean, senior, and deliberately focused. Decisions happen directly with the minds directing, designing, and building the work.",
  },
  {
    code: "02",
    title: "Structure creates freedom",
    text: "A disciplined architectural grid does not limit creativity — it gives every bold crop, transition, and typographic contrast lasting weight.",
  },
  {
    code: "03",
    title: "Design & engineering as one",
    text: "Digital experiences suffer when static frames are handed off to strangers. Motion curves, spacing, and performance budgets are shaped together.",
  },
  {
    code: "04",
    title: "Honesty in every frame",
    text: "Conceptual studies are clearly labeled as conceptual work. We never fabricate awards, testimonials, or invented metrics — craft speaks for itself.",
  },
];

export default async function StudioPage() {
  const settings = await getSiteSettings();

  return (
    <PageTransition>
      <div data-geo-theme="dark" className="relative bg-forest text-warmwhite pt-36 pb-24 md:pt-44 md:pb-28">
        <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
          <header className="mb-16 md:mb-24">
            <p className="ff-coord text-terracotta mb-5">
              THE STUDIO / PHILOSOPHY
            </p>
            <EditorialTypography
              as="h1"
              immediate
              lines={["WE BELIEVE", "THE DETAILS ARE", "THE DIFFERENCE."]}
              framedWords={["DETAILS"]}
              frameTone="terracotta"
              className="ff-display text-[clamp(2.8rem,7.8vw,7rem)] font-black text-warmwhite max-w-5xl"
            />
          </header>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <GeometricImageReveal immediate mode="horizontal" bracketColor="terracotta">
                <ParallaxImage
                  src="/images/studio-camera.jpg"
                  alt="Analog 35mm Minolta camera and 50mm f/1.7 lens on dark reflective surface"
                  priority
                  sizes="(max-width: 768px) 100vw, 58vw"
                  className="aspect-[16/10] w-full border border-ivory/15 bg-graphite"
                  imgClassName="ff-photo-grade"
                  offset={24}
                />
              </GeometricImageReveal>
            </div>
            <div className="md:col-span-5 md:pl-8 space-y-6">
              <p className="text-lg leading-relaxed text-ivory/85 md:text-xl">
                {settings.brand_name} is an independent creative production and
                digital experience studio built on a single premise:{" "}
                <span className="text-terracotta">{settings.tagline}</span>
              </p>
              <p className="text-sm leading-relaxed text-stone md:text-base">
                We operate as a remote-ready, collaboration-first studio working
                with founders, brands, and creative partners across time zones.
              </p>
            </div>
          </div>
        </div>
      </div>

      <section data-geo-theme="light" className="relative bg-ivory text-forest py-24 md:py-32">
        <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
          <p className="ff-coord text-terracotta mb-10">
            CREATIVE PRINCIPLES
          </p>
          <div className="border-t border-forest/15">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.code}
                className="grid grid-cols-1 gap-4 border-b border-forest/15 py-9 md:grid-cols-12 md:items-baseline"
              >
                <span className="ff-coord text-terracotta md:col-span-2">
                  {pillar.code}
                </span>
                <h2 className="ff-display text-2xl font-black text-forest md:col-span-4 md:text-3xl">
                  {pillar.title}
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-forest/75 md:col-span-6 md:text-[15px]">
                  {pillar.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section data-geo-theme="dark" className="relative bg-forest text-warmwhite py-24 md:py-32">
        <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <GeometricImageReveal mode="vertical" bracketColor="ivory">
                <ParallaxImage
                  src="/images/studio-architecture.jpg"
                  alt="Soaring museum atrium with geometric skylight shadows"
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="aspect-[4/5] w-full border border-ivory/15 bg-graphite"
                  imgClassName="ff-photo-grade"
                  offset={22}
                />
              </GeometricImageReveal>
            </div>
            <div className="md:col-span-7 md:pl-10 space-y-7">
              <p className="ff-coord text-terracotta">
                START A CONVERSATION
              </p>
              <h2 className="ff-display text-[clamp(2.2rem,5.2vw,4.8rem)] font-black text-warmwhite">
                READY TO BUILD<br />
                SOMETHING<br />
                UNMISTAKABLE?
              </h2>
              <p className="max-w-lg text-base leading-relaxed text-stone">
                Whether launching a new venture, re-architecting your digital
                presence, or directing a flagship campaign, send us the brief.
              </p>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-3 bg-terracotta px-7 py-4 font-mono text-[11px] font-semibold tracking-[0.15em] text-warmwhite uppercase transition-colors hover:bg-ivory hover:text-forest"
              >
                Start a Project
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
