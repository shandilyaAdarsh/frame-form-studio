"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/studio";
import { GeometricImageReveal } from "@/components/geometry/GeometricImageReveal";
import { GeometricTransition } from "@/components/geometry/GeometricTransition";
import { ParallaxImage } from "@/components/motion/ParallaxImage";

/**
 * Architectural Framed Project Compositions.
 * Each layout variant uses a distinct mask reveal, crop geometry, and
 * hover framing response aligned to the Living Grid.
 */
export function ProjectCard({
  project,
  variant = "asymmetric-left",
  index = 0,
}: {
  project: Project;
  variant?: Project["layout_variant"];
  index?: number;
}) {
  const href = `/work/${project.slug}`;
  const num = String(index + 1).padStart(2, "0");
  const secondaryMedia = project.media?.[1];

  const metaLine = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 ff-coord">
      <span className="inline-block border border-terracotta/70 px-1.5 py-0.5 text-terracotta transition-transform duration-300 group-hover:translate-x-0.5">
        {num}
      </span>
      <span className="text-stone">{project.category}</span>
      <span className="text-stone">{project.year}</span>
      {project.is_conceptual ? (
        <span className="border border-ivory/20 px-1.5 py-0.5 text-ivory/75">
          Concept
        </span>
      ) : null}
    </div>
  );

  // 01 — Full-width cinema frame (vertical shutter reveal + brackets)
  if (variant === "full-cinematic") {
    return (
      <article className="group border-b border-ivory/15 pb-20 md:pb-28">
        <GeometricTransition href={href} title={project.title} className="block">
          <GeometricImageReveal mode="frame" bracketColor="terracotta">
            <ParallaxImage
              src={project.cover_image}
              alt={project.cover_alt}
              sizes="100vw"
              className="aspect-[16/9] w-full md:aspect-[21/9] border border-ivory/15 bg-graphite"
              imgClassName="ff-photo-grade"
              offset={32}
            />
          </GeometricImageReveal>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="space-y-3 lg:col-span-7">
              {metaLine}
              <h3 className="ff-display text-[clamp(2.4rem,5.4vw,5.2rem)] font-black text-warmwhite transition-transform duration-500 ease-out group-hover:translate-x-2">
                {project.title}
              </h3>
            </div>
            <div className="flex flex-col justify-between gap-5 lg:col-span-5 lg:items-end lg:text-right">
              <p className="max-w-md text-sm leading-relaxed text-ivory/75 md:text-[15px]">
                {project.short_description}
              </p>
              <span className="ff-coord inline-flex items-center gap-2 text-warmwhite transition-colors group-hover:text-terracotta">
                Inspect frame
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </GeometricTransition>
      </article>
    );
  }

  // 02 — Asymmetric editorial diptych (horizontal reveal + offset secondary plate)
  if (variant === "asymmetric-left") {
    return (
      <article className="group border-b border-ivory/15 pb-20 md:pb-28">
        <GeometricTransition
          href={href}
          title={project.title}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-8">
            <GeometricImageReveal mode="horizontal" bracketColor="ivory">
              <ParallaxImage
                src={project.cover_image}
                alt={project.cover_alt}
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="aspect-[16/10] w-full border border-ivory/15 bg-graphite"
                imgClassName="ff-photo-grade"
                offset={28}
              />
            </GeometricImageReveal>
          </div>

          <div className="space-y-6 lg:col-span-4 lg:pl-6">
            {secondaryMedia ? (
              <div className="hidden lg:block mb-8">
                <GeometricImageReveal mode="vertical" delay={0.14} bracketColor="terracotta">
                  <div className="relative aspect-[16/10] w-4/5 overflow-hidden border border-ivory/15 bg-graphite">
                    <Image
                      src={secondaryMedia.url}
                      alt={secondaryMedia.alt_text}
                      fill
                      sizes="24vw"
                      className="ff-photo-grade object-cover group-hover:scale-105"
                    />
                  </div>
                </GeometricImageReveal>
              </div>
            ) : null}

            {metaLine}
            <h3 className="ff-display text-[clamp(2.1rem,4vw,3.9rem)] font-black text-warmwhite transition-transform duration-500 ease-out group-hover:translate-x-1.5">
              {project.title}
            </h3>
            <p className="text-sm leading-relaxed text-ivory/75 md:text-[15px]">
              {project.short_description}
            </p>
            <span className="ff-coord inline-flex items-center gap-2 pt-1 text-warmwhite transition-colors group-hover:text-terracotta">
              Inspect frame
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </GeometricTransition>
      </article>
    );
  }

  // 03 — Diagonal clip-path reveal on right-hand frame
  if (variant === "asymmetric-right") {
    return (
      <article className="group border-b border-ivory/15 pb-20 md:pb-28">
        <GeometricTransition
          href={href}
          title={project.title}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
        >
          <div className="space-y-6 lg:col-span-5 lg:pr-10 order-2 lg:order-1">
            {metaLine}
            <h3 className="ff-display text-[clamp(2.1rem,4vw,3.9rem)] font-black text-warmwhite transition-transform duration-500 ease-out group-hover:translate-x-1.5">
              {project.title}
            </h3>
            <p className="max-w-md text-sm leading-relaxed text-ivory/75 md:text-[15px]">
              {project.short_description}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {project.services.slice(0, 3).map((s) => (
                <span key={s} className="ff-coord text-stone">
                  {s}
                  <span className="ml-3 text-ivory/20">/</span>
                </span>
              ))}
            </div>
            <span className="ff-coord inline-flex items-center gap-2 pt-2 text-warmwhite transition-colors group-hover:text-terracotta">
              Inspect frame
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2">
            <GeometricImageReveal mode="diagonal" bracketColor="terracotta">
              <ParallaxImage
                src={project.cover_image}
                alt={project.cover_alt}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="aspect-[4/3] w-full border border-ivory/15 bg-graphite"
                imgClassName="ff-photo-grade"
                offset={30}
              />
            </GeometricImageReveal>
          </div>
        </GeometricTransition>
      </article>
    );
  }

  // 04 — Vertical architectural elevation paired with tactile texture plate
  if (variant === "vertical-editorial") {
    return (
      <article className="group border-b border-ivory/15 pb-20 md:pb-28">
        <GeometricTransition
          href={href}
          title={project.title}
          className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center"
        >
          <div className="md:col-span-5 md:col-start-2">
            <GeometricImageReveal mode="vertical" bracketColor="terracotta">
              <ParallaxImage
                src={project.cover_image}
                alt={project.cover_alt}
                sizes="(max-width: 768px) 100vw, 42vw"
                className="aspect-[4/5] w-full border border-ivory/15 bg-graphite"
                imgClassName="ff-photo-grade"
                offset={26}
              />
            </GeometricImageReveal>
          </div>

          <div className="space-y-6 md:col-span-5 md:pl-8">
            {metaLine}
            <h3 className="ff-display text-[clamp(2.1rem,4.2vw,3.9rem)] font-black text-warmwhite transition-transform duration-500 ease-out group-hover:translate-x-1.5">
              {project.title}
            </h3>
            <p className="max-w-md text-sm leading-relaxed text-ivory/75 md:text-base">
              {project.short_description}
            </p>
            <span className="ff-coord inline-flex items-center gap-2 pt-2 text-warmwhite transition-colors group-hover:text-terracotta">
              Inspect frame
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>

            {secondaryMedia ? (
              <div className="hidden md:block pt-8">
                <GeometricImageReveal mode="horizontal" delay={0.18} bracketColor="ivory">
                  <div className="relative aspect-[16/9] w-3/4 overflow-hidden border border-ivory/15 bg-graphite">
                    <Image
                      src={secondaryMedia.url}
                      alt={secondaryMedia.alt_text}
                      fill
                      sizes="28vw"
                      className="ff-photo-grade object-cover group-hover:scale-105"
                    />
                  </div>
                </GeometricImageReveal>
              </div>
            ) : null}
          </div>
        </GeometricTransition>
      </article>
    );
  }

  // 05 — Gallery spread (offset right)
  return (
    <article className="group border-b border-ivory/15 pb-20 md:pb-28">
      <GeometricTransition
        href={href}
        title={project.title}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end"
      >
        <div className="lg:col-span-8 lg:col-start-5">
          <GeometricImageReveal mode="frame" bracketColor="ivory">
            <ParallaxImage
              src={project.cover_image}
              alt={project.cover_alt}
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="aspect-[16/10] w-full border border-ivory/15 bg-graphite"
              imgClassName="ff-photo-grade"
              offset={28}
            />
          </GeometricImageReveal>
        </div>

        <div className="space-y-5 lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:pr-8">
          {metaLine}
          <h3 className="ff-display text-[clamp(2rem,3.9vw,3.7rem)] font-black text-warmwhite transition-transform duration-500 ease-out group-hover:translate-x-1.5">
            {project.title}
          </h3>
          <p className="text-sm leading-relaxed text-ivory/75 md:text-[15px]">
            {project.short_description}
          </p>
          <span className="ff-coord inline-flex items-center gap-2 pt-2 text-warmwhite transition-colors group-hover:text-terracotta">
            Inspect frame
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </GeometricTransition>
    </article>
  );
}
