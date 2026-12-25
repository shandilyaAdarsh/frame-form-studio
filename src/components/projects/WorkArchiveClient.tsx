"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/types/studio";
import { ProjectCard } from "./ProjectCard";

export function WorkArchiveClient({ projects }: { projects: Project[] }) {
  const [selectedFilter, setSelectedFilter] = useState<string>("All");

  const filters = useMemo(() => {
    const tags = new Set<string>(["All"]);
    projects.forEach((p) => {
      p.services.forEach((s) => tags.add(s));
    });
    return Array.from(tags);
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedFilter === "All") return projects;
    return projects.filter((p) => p.services.includes(selectedFilter));
  }, [projects, selectedFilter]);

  return (
    <div>
      {/* Filter rail */}
      <div className="mb-16 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-ivory/15 py-5">
        <span className="ff-coord text-stone mr-1">Filter:</span>
        {filters.map((tag) => {
          const active = selectedFilter === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedFilter(tag)}
              className={`border-b pb-1 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                active
                  ? "border-terracotta text-warmwhite font-semibold"
                  : "border-transparent text-stone hover:text-warmwhite"
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-hairline bg-surface p-16 text-center space-y-3">
          <p className="ff-display text-2xl font-black text-ivory">
            No studies match this discipline.
          </p>
          <button
            type="button"
            onClick={() => setSelectedFilter("All")}
            className="ff-mono-label text-lime hover:text-ivory"
          >
            Reset filter →
          </button>
        </div>
      ) : (
        <div className="space-y-20 md:space-y-28">
          {filtered.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              variant={project.layout_variant}
              index={idx}
            />
          ))}
        </div>
      )}
    </div>
  );
}
