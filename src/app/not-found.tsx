import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div
      data-geo-theme="dark"
      className="relative bg-forest text-warmwhite flex min-h-[82vh] items-center"
    >
      <div className="relative z-[2] mx-auto w-full max-w-[1480px] px-6 py-32 md:px-10">
        <p className="ff-coord text-terracotta mb-4">404 / FRAME MISSING</p>
        <h1 className="ff-display text-[clamp(3.2rem,9vw,8rem)] font-black text-warmwhite mb-6">
          OFF THE<br />GRID.
        </h1>
        <p className="max-w-md text-base text-stone mb-10">
          The frame or case study you requested does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 bg-terracotta px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-warmwhite uppercase hover:bg-ivory hover:text-forest transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return Home
        </Link>
      </div>
    </div>
  );
}
