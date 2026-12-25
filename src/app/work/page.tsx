import type { Metadata } from "next";
import { listProjects } from "@/lib/data/repository";
import { PageTransition } from "@/components/motion/PageTransition";
import { WorkArchiveClient } from "@/components/projects/WorkArchiveClient";
import { EditorialTypography } from "@/components/geometry/EditorialTypography";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Selected Work",
  description:
    "Explore conceptual brand identity, film direction, creative strategy, and digital experience studies crafted by FRAME / FORM.",
};

export default async function WorkPage() {
  const projects = await listProjects();

  return (
    <PageTransition>
      <div
        data-geo-theme="dark"
        className="relative bg-forest text-warmwhite pb-28 pt-36 md:pb-36 md:pt-44"
      >
        <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
          <div className="mb-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="ff-coord text-terracotta mb-5">ARCHIVE / WORK</p>
              <EditorialTypography
                as="h1"
                immediate
                lines={["SELECTED", "STUDIES."]}
                className="ff-display text-[clamp(2.8rem,8vw,7.4rem)] font-black text-warmwhite"
              />
            </div>
            <div className="lg:col-span-4 space-y-4">
              <p className="text-sm leading-relaxed text-ivory/75 md:text-base">
                A curated index of conceptual brand systems, interactive digital
                architectures, and campaign film treatments. Every study is
                explicitly marked as original conceptual work.
              </p>
              <p className="ff-coord text-warmwhite">
                {projects.length} Published Studies
              </p>
            </div>
          </div>

          <WorkArchiveClient projects={projects} />
        </div>
      </div>
    </PageTransition>
  );
}
