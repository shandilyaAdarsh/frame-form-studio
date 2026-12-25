import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { getProjectBySlug, listProjects } from "@/lib/data/repository";
import { PageTransition } from "@/components/motion/PageTransition";
import { GeometricImageReveal } from "@/components/geometry/GeometricImageReveal";
import { EditorialTypography } from "@/components/geometry/EditorialTypography";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { cn } from "@/lib/utils/cn";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Case Study Not Found" };

  return {
    title: project.seo_title || `${project.title} — Case Study`,
    description: project.seo_description || project.short_description,
    openGraph: {
      title: project.title,
      description: project.short_description,
      images: [{ url: project.cover_image, alt: project.cover_alt }],
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([
    getProjectBySlug(slug),
    listProjects(),
  ]);

  if (!project) {
    notFound();
  }

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const nextProject =
    allProjects.length > 1
      ? allProjects[(currentIdx + 1) % allProjects.length]
      : null;

  return (
    <PageTransition>
      <article className="relative">
        {/* Top dark Forest intro & hero frame */}
        <div data-geo-theme="dark" className="relative bg-forest text-warmwhite pb-20 pt-28 md:pb-28 md:pt-36">
          <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-ivory/15 pb-5">
              <Link
                href="/work"
                className="ff-coord inline-flex items-center gap-2 text-ivory/80 hover:text-terracotta transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to archive
              </Link>

              <div className="flex items-center gap-3 ff-coord">
                <span className="text-stone">{project.accent_label}</span>
                {project.is_conceptual ? (
                  <span className="border border-terracotta/70 px-2.5 py-0.5 text-terracotta">
                    Conceptual Project
                  </span>
                ) : null}
              </div>
            </div>

            <header className="mb-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="ff-coord text-terracotta mb-4">
                  {project.category} · {project.year}
                </p>
                <EditorialTypography
                  as="h1"
                  immediate
                  lines={[project.title]}
                  className="ff-display text-[clamp(2.8rem,8.5vw,7.8rem)] font-black text-warmwhite"
                />
              </div>
              <div className="lg:col-span-4 space-y-5">
                <p className="text-base leading-relaxed text-ivory/85 md:text-lg">
                  {project.intro}
                </p>
                {project.is_conceptual ? (
                  <p className="border-l border-terracotta pl-4 text-xs leading-relaxed text-stone">
                    Conceptual disclosure: This case study is an original internal
                    studio exploration created to demonstrate design, narrative,
                    and digital execution — not a commercial client commission.
                  </p>
                ) : null}
              </div>
            </header>

            <GeometricImageReveal immediate mode="frame" bracketColor="terracotta">
              <ParallaxImage
                src={project.cover_image}
                alt={project.cover_alt}
                priority
                sizes="100vw"
                className="aspect-[16/9] w-full border border-ivory/15 bg-graphite md:aspect-[21/9]"
                imgClassName="ff-photo-grade"
                offset={32}
              />
            </GeometricImageReveal>
          </div>
        </div>

        {/* Light Architectural Ivory narrative chapter */}
        <div data-geo-theme="light" className="relative bg-ivory text-forest py-20 md:py-28">
          <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10 space-y-20 md:space-y-28">
            <section className="grid grid-cols-1 gap-12 border-t border-forest/15 pt-12 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="ff-coord text-terracotta mb-3">01 / Challenge</p>
                <h2 className="ff-display text-3xl font-black text-forest md:text-4xl">
                  CREATIVE<br />CHALLENGE
                </h2>
              </div>
              <div className="md:col-span-8">
                <p className="max-w-2xl text-lg leading-relaxed text-forest/85 md:text-xl">
                  {project.challenge}
                </p>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-12 border-t border-forest/15 pt-12 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="ff-coord text-terracotta mb-3">02 / Direction</p>
                <h2 className="ff-display text-3xl font-black text-forest md:text-4xl">
                  CONCEPT &amp;<br />VISUAL<br />DIRECTION
                </h2>
              </div>
              <div className="md:col-span-8">
                <p className="max-w-2xl text-lg leading-relaxed text-forest/85 md:text-xl">
                  {project.concept_direction}
                </p>
              </div>
            </section>

            {project.media.length > 0 ? (
              <section className="space-y-12 border-t border-forest/15 pt-12">
                <div className="flex items-end justify-between">
                  <p className="ff-coord text-terracotta">03 / Media Plates</p>
                  <p className="ff-coord text-graphite">
                    {project.media.length} FRAME{project.media.length === 1 ? "" : "S"}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
                  {project.media.map((item, idx) => {
                    const wide = item.aspect_ratio === "16/9" || item.aspect_ratio === "21/9";
                    return (
                      <figure
                        key={item.id}
                        className={cn(
                          "space-y-3",
                          wide ? "md:col-span-12" : "md:col-span-6 md:col-start-4"
                        )}
                      >
                        <GeometricImageReveal
                          mode={idx % 2 === 0 ? "horizontal" : "vertical"}
                          bracketColor="forest"
                        >
                          <div
                            className={cn(
                              "relative w-full overflow-hidden border border-forest/15 bg-forest",
                              item.aspect_ratio === "4/5"
                                ? "aspect-[4/5]"
                                : item.aspect_ratio === "4/3"
                                ? "aspect-[4/3]"
                                : item.aspect_ratio === "1/1"
                                ? "aspect-square"
                                : item.aspect_ratio === "21/9"
                                ? "aspect-[21/9]"
                                : "aspect-[16/9]"
                            )}
                          >
                            {item.media_type === "video" ? (
                              <video
                                src={item.url}
                                controls
                                muted
                                playsInline
                                preload="metadata"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Image
                                src={item.url}
                                alt={item.alt_text}
                                fill
                                sizes={wide ? "100vw" : "50vw"}
                                className="ff-photo-grade object-cover"
                              />
                            )}
                          </div>
                        </GeometricImageReveal>
                        {item.caption ? (
                          <figcaption className="ff-coord text-graphite">
                            {item.caption}
                          </figcaption>
                        ) : null}
                      </figure>
                    );
                  })}
                </div>
              </section>
            ) : null}

            <section className="grid grid-cols-1 gap-12 border-t border-forest/15 pt-12 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="ff-coord text-terracotta mb-3">04 / Development</p>
                <h2 className="ff-display text-3xl font-black text-forest md:text-4xl">
                  DESIGN<br />DEVELOPMENT
                </h2>
              </div>
              <div className="md:col-span-8">
                <p className="max-w-2xl text-lg leading-relaxed text-forest/85 md:text-xl">
                  {project.design_development}
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* Closing Forest Charcoal deliverables & next project */}
        <div data-geo-theme="dark" className="relative bg-forest text-warmwhite py-20 md:py-28">
          <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10 space-y-20">
            <section className="grid grid-cols-1 gap-12 md:grid-cols-2">
              <div className="border-t border-ivory/25 pt-8">
                <p className="ff-coord text-terracotta mb-5">05 / Deliverables</p>
                <ul className="space-y-3.5 text-base text-ivory/85">
                  {project.deliverables.map((d) => (
                    <li
                      key={d}
                      className="flex items-start gap-3 border-b border-ivory/15 pb-3 last:border-b-0 last:pb-0"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-terracotta" aria-hidden="true" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-ivory/25 pt-8 flex flex-col justify-between gap-10">
                <div>
                  <p className="ff-coord text-terracotta mb-5">06 / Services Provided</p>
                  <div className="flex flex-wrap gap-2.5">
                    {project.services.map((s) => (
                      <span
                        key={s}
                        className="border border-ivory/25 px-4 py-2 ff-coord text-ivory/85"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 border-t border-ivory/15 pt-6">
                  <p className="text-sm text-stone">
                    Ready to build something with this level of craft?
                  </p>
                  <Link
                    href="/contact"
                    className="ff-coord inline-flex items-center gap-2 text-warmwhite hover:text-terracotta transition-colors"
                  >
                    Start a project conversation
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>

            {nextProject ? (
              <section className="border-t border-ivory/15 pt-16">
                <Link
                  href={`/work/${nextProject.slug}`}
                  className="group block border border-ivory/20 bg-graphite/50 p-8 transition-colors hover:border-terracotta md:p-14"
                  data-cursor="NEXT"
                >
                  <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
                    <div className="space-y-3">
                      <p className="ff-coord text-terracotta">
                        NEXT STUDY — {nextProject.year}
                      </p>
                      <h2 className="ff-display text-[clamp(2rem,5vw,4.5rem)] font-black text-warmwhite transition-transform duration-300 group-hover:translate-x-2">
                        {nextProject.title}
                      </h2>
                      <p className="text-sm text-stone">{nextProject.category}</p>
                    </div>
                    <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center border border-ivory/30 text-warmwhite transition-all duration-300 group-hover:border-terracotta group-hover:bg-terracotta">
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </section>
            ) : null}
          </div>
        </div>
      </article>
    </PageTransition>
  );
}
