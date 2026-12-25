import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SiteSettings } from "@/types/studio";
import { Wordmark } from "./Wordmark";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer
      data-geo-theme="dark"
      className="relative z-[2] border-t border-ivory/15 bg-forest-deep text-warmwhite"
    >
      <div className="mx-auto max-w-[1480px] px-6 py-20 md:px-10 md:py-24">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <Wordmark className="text-xl" />
            <p className="max-w-md text-[15px] leading-relaxed text-stone">
              {settings.tagline} Independent creative production and digital
              experience studio built around framing, composition, structure,
              and expressive craft.
            </p>
            <p className="ff-coord text-stone inline-flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden="true" />
              {settings.availability_label}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6">
            <div className="space-y-4">
              <p className="ff-coord text-stone">Index</p>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/" className="text-ivory/80 hover:text-warmwhite transition-colors">
                    Overview
                  </Link>
                </li>
                <li>
                  <Link href="/work" className="text-ivory/80 hover:text-warmwhite transition-colors">
                    Selected Work
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="text-ivory/80 hover:text-warmwhite transition-colors">
                    Services
                  </Link>
                </li>
                <li>
                  <Link href="/studio" className="text-ivory/80 hover:text-warmwhite transition-colors">
                    Studio
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <p className="ff-coord text-stone">Disciplines</p>
              <ul className="space-y-3 text-sm text-ivory/75">
                <li>Brand &amp; Identity</li>
                <li>Digital Experiences</li>
                <li>Film &amp; Motion</li>
                <li>Campaigns &amp; Content</li>
                <li>Creative Strategy</li>
              </ul>
            </div>

            <div className="space-y-4 col-span-2 sm:col-span-1">
              <p className="ff-coord text-stone">Inquiries</p>
              <div className="space-y-3 text-sm">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-warmwhite hover:text-terracotta transition-colors font-medium"
                >
                  Start a project
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <p className="text-stone break-all">{settings.contact_email}</p>
                <Link
                  href="/admin"
                  className="inline-block ff-coord text-stone hover:text-warmwhite transition-colors pt-2"
                >
                  Studio Console →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-ivory/15 pt-8 md:flex-row md:items-center md:justify-between">
          <p className="ff-coord text-stone">
            © {new Date().getFullYear()} {settings.brand_name}. Conceptual studies explicitly labeled.
          </p>
          <p className="ff-coord text-stone">
            {settings.tagline} · Living Grid 2026
          </p>
        </div>
      </div>
    </footer>
  );
}
