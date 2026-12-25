import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  getRepositoryMode,
  listProjects,
  listServices,
  getSiteSettings,
} from "@/lib/data/repository";
import { HeroSection } from "@/components/hero/HeroSection";
import { CreativeStatement } from "@/components/home/CreativeStatement";
import { SelectedWorkSection } from "@/components/home/SelectedWorkSection";
import { ServiceAccordion } from "@/components/services/ServiceAccordion";
import { ProcessTimeline } from "@/components/home/ProcessTimeline";
import { StudioSection } from "@/components/home/StudioSection";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { EditorialTypography } from "@/components/geometry/EditorialTypography";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, projects, services] = await Promise.all([
    getSiteSettings(),
    listProjects(),
    listServices(),
  ]);

  const featured = projects.filter((p) => p.featured);
  const displayProjects = featured.length > 0 ? featured : projects.slice(0, 5);
  const storageMode = getRepositoryMode();

  return (
    <>
      {/* 00 — Forest Charcoal (#172B28) Editorial Hero Composition */}
      <HeroSection settings={settings} />

      {/* 01 — Architectural Ivory (#E9E2D4) Typographic Structure */}
      <CreativeStatement />

      {/* 02 — Forest Charcoal (#172B28) Framed Selected Work */}
      <SelectedWorkSection projects={displayProjects} />

      {/* 03 — Architectural Ivory (#E9E2D4) Modular Service Index */}
      <ServiceAccordion services={services} theme="light" />

      {/* 04 — Deep Graphite (#252A28) Design System Process Diagram */}
      <ProcessTimeline />

      {/* 05 — Architectural Ivory (#E9E2D4) Studio — The Grid in Practice */}
      <StudioSection settings={settings} />

      {/* 06 — Forest Charcoal (#172B28) Final Composition / Contact */}
      <section
        id="contact"
        data-geo-theme="dark"
        className="relative bg-forest text-warmwhite py-28 md:py-40"
      >
        <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-8">
              <p className="ff-coord text-terracotta">
                SEC.06 / FINAL COMPOSITION
              </p>
              <EditorialTypography
                as="h2"
                lines={["HAVE", "SOMETHING", "WORTH", "MAKING?"]}
                framedWords={["WORTH"]}
                frameTone="terracotta"
                className="ff-display text-[clamp(2.35rem,4.6vw,4.6rem)] font-black text-warmwhite"
              />
              <p className="max-w-sm text-[15px] leading-relaxed text-stone">
                Share the ambition, timeline, and problem worth framing. Every
                brief is validated and stored securely before confirmation.
              </p>

              <div className="space-y-4 border-t border-ivory/15 pt-7">
                <p className="ff-coord text-stone">Direct Desk</p>
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="group inline-flex items-center gap-2 font-display text-xl font-bold text-warmwhite hover:text-terracotta transition-colors"
                >
                  {settings.contact_email}
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
                <p className="ff-coord text-stone pt-2">
                  Prefer the dedicated brief page?{" "}
                  <Link href="/contact" className="text-warmwhite hover:text-terracotta underline underline-offset-4">
                    Open /contact
                  </Link>
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 lg:pl-6">
              <EnquiryForm storageMode={storageMode} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
