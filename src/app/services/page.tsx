import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { listServices } from "@/lib/data/repository";
import { PageTransition } from "@/components/motion/PageTransition";
import { ServiceAccordion } from "@/components/services/ServiceAccordion";
import { ProcessTimeline } from "@/components/home/ProcessTimeline";
import { EditorialTypography } from "@/components/geometry/EditorialTypography";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services & Capabilities",
  description:
    "Explore FRAME / FORM capabilities across Brand & Identity, Digital Experiences, Film & Motion, Campaigns & Content, and Creative Strategy.",
};

export default async function ServicesPage() {
  const services = await listServices();

  return (
    <PageTransition>
      <div data-geo-theme="dark" className="relative bg-forest text-warmwhite pb-16 pt-36 md:pt-44">
        <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="ff-coord text-terracotta mb-5">
                CAPABILITIES / MODULAR INDEX
              </p>
              <EditorialTypography
                as="h1"
                immediate
                lines={["CREATIVE", "DISCIPLINES."]}
                className="ff-display text-[clamp(2.8rem,7.8vw,7rem)] font-black text-warmwhite"
              />
            </div>
            <div className="lg:col-span-4 space-y-5">
              <p className="text-sm leading-relaxed text-ivory/75 md:text-base">
                Strategy, visual identity, film direction, and digital engineering
                integrated into cohesive systems — so nothing gets diluted
                between concept and launch.
              </p>
              <Link
                href="/contact"
                className="ff-coord inline-flex items-center gap-2 text-warmwhite hover:text-terracotta transition-colors"
              >
                Discuss your project
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ServiceAccordion services={services} showSectionHeading={false} theme="light" />
      <ProcessTimeline />
    </PageTransition>
  );
}
