import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Ensures foreground editorial content sits cleanly ABOVE the persistent
 * GeometricBackground layer (`z-[1]`) while keeping section surface colors
 * painted underneath (`z-0`).
 */
export function ScrollComposition({
  id,
  theme = "dark",
  surfaceClass,
  className,
  children,
}: {
  id?: string;
  theme?: "dark" | "light";
  surfaceClass?: string;
  className?: string;
  children: ReactNode;
}) {
  const defaultSurface =
    theme === "light" ? "bg-ivory text-forest" : "bg-forest text-warmwhite";

  return (
    <section
      id={id}
      data-geo-theme={theme}
      className={cn("relative", surfaceClass || defaultSurface, className)}
    >
      <div className="relative z-[2]">{children}</div>
    </section>
  );
}
