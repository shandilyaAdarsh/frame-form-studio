import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getRepositoryMode, getSiteSettings } from "@/lib/data/repository";
import { PageTransition } from "@/components/motion/PageTransition";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { EditorialTypography } from "@/components/geometry/EditorialTypography";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact — Start a Project",
  description:
    "Submit a project enquiry for brand identity, digital experiences, film & motion, social campaigns, or creative strategy.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const [settings, query] = await Promise.all([
    getSiteSettings(),
    searchParams,
  ]);
  const storageMode = getRepositoryMode();

  return (
    <PageTransition>
      <div
        data-geo-theme="dark"
        className="relative bg-forest text-warmwhite pb-28 pt-36 md:pb-36 md:pt-44"
      >
        <div className="relative z-[2] mx-auto max-w-[1480px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-8">
              <p className="ff-coord text-terracotta">
                CONTACT / START A PROJECT
              </p>
              <EditorialTypography
                as="h1"
                immediate
                lines={["HAVE", "SOMETHING", "WORTH", "MAKING?"]}
                framedWords={["WORTH"]}
                frameTone="terracotta"
                className="ff-display text-[clamp(2.35rem,4.6vw,4.6rem)] font-black text-warmwhite"
              />
              <p className="max-w-md text-[15px] leading-relaxed text-stone">
                Tell us about the idea, scope, budget window, and target timeline.
                Every validated submission is saved securely on the server before
                confirmation appears.
              </p>

              <div className="space-y-6 border-t border-ivory/15 pt-8">
                <div>
                  <p className="ff-coord text-stone mb-2">Direct Email</p>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="group inline-flex items-center gap-2 font-display text-xl font-bold text-warmwhite hover:text-terracotta transition-colors"
                  >
                    {settings.contact_email}
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </a>
                </div>

                <div>
                  <p className="ff-coord text-stone mb-2">Availability</p>
                  <p className="text-sm text-ivory/85 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden="true" />
                    {settings.availability_label}
                  </p>
                </div>

                <div>
                  <p className="ff-coord text-stone mb-2">Active Persistence</p>
                  <p className="text-xs leading-relaxed text-stone">
                    {storageMode === "supabase"
                      ? "Connected to Supabase Postgres with Row Level Security."
                      : "Running in local server datastore mode (.data/store.json). Provide Supabase environment variables in .env.local for cloud persistence."}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 lg:pl-8">
              <EnquiryForm
                defaultProjectType={query.type}
                storageMode={storageMode}
              />
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
