"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/types/studio";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { CreativeCanvas } from "@/components/home/CreativeCanvas";

export function SelectedWorkSection({ projects }: { projects: Project[] }) {
  return (
    <section
      id="work"
      data-geo-theme="dark"
      className="relative bg-forest text-warmwhite py-28 md:py-40"
    >
      <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
        <div className="mb-20 flex flex-col justify-between gap-8 border-b border-ivory/15 pb-9 md:mb-28 md:flex-row md:items-end">
          <div>
            <p className="ff-coord text-terracotta mb-4">
              SEC.02 / FRAME &amp; COMPOSITION
            </p>
            <h2 className="ff-display text-[clamp(2.5rem,6vw,5.6rem)] font-black text-warmwhite">
              SELECTED WORK<br />
              &amp; STUDIES.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="max-w-xs text-sm leading-relaxed text-stone md:text-right">
              Original conceptual studies demonstrating framing, typography,
              identity systems, and art direction. Clearly labeled conceptual work.
            </p>
            <Link
              href="/work"
              className="ff-coord ff-link-underline text-warmwhite hover:text-terracotta"
              data-cursor="ARCHIVE"
            >
              Open archive ({projects.length})
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="space-y-24 md:space-y-32">
          {projects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              variant={project.layout_variant}
              index={idx}
            />
          ))}
        </div>

        {/* Restored original optical-frame interactive animation */}
        <CreativeCanvas embedded />
      </div>
    </section>
  );
}
