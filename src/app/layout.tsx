import type { Metadata, Viewport } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/data/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GeometricBackground } from "@/components/geometry/GeometricBackground";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { MotionConfigProvider } from "@/components/motion/MotionConfigProvider";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-archivo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#172B28",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${settings.brand_name} — Creative Production & Digital Experience Studio`,
      template: `%s | ${settings.brand_name}`,
    },
    description: settings.hero_subcopy,
    openGraph: {
      type: "website",
      title: `${settings.brand_name} — ${settings.tagline}`,
      description: settings.hero_subcopy,
      siteName: settings.brand_name,
      images: [
        {
          url: "/images/hero-cinema.jpg",
          width: 1920,
          height: 1280,
          alt: "FRAME / FORM cinema camera studio frame",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${settings.brand_name} — ${settings.tagline}`,
      description: settings.hero_subcopy,
      images: ["/images/hero-cinema.jpg"],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${archivo.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-forest text-warmwhite antialiased selection:bg-terracotta selection:text-warmwhite">
        <MotionConfigProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-terracotta focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-warmwhite"
          >
            Skip to main content
          </a>
          <ScrollProgress />
          <CustomCursor />
          <div className="ff-paper-grain" aria-hidden="true" />

          {/* ONE persistent layout-level Living Geometry SVG layer */}
          <GeometricBackground />

          <SiteHeader availabilityLabel={settings.availability_label} />
          <main id="main-content" className="min-h-screen">
            {children}
          </main>
          <SiteFooter settings={settings} />
        </MotionConfigProvider>
      </body>
    </html>
  );
}
