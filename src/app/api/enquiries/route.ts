import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validation/schemas";
import {
  createEnquiry,
  getRepositoryMode,
  listEnquiries,
} from "@/lib/data/repository";
import { getCurrentAdmin } from "@/lib/auth/session";

// Simple in-memory sliding-window rate limiter per IP (5 requests / 10 min)
const rateBuckets = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const enquiries = await listEnquiries();
    return NextResponse.json({ enquiries, mode: getRepositoryMode() });
  } catch (err) {
    console.error("GET /api/enquiries error:", err);
    return NextResponse.json(
      { error: "Unable to load enquiries." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions received. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Please check the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // Bot timing check: reject submissions faster than 1.2s after form render
  if (
    typeof parsed.data.rendered_at === "number" &&
    Date.now() - parsed.data.rendered_at < 1200
  ) {
    return NextResponse.json(
      { error: "Submission rejected by anti-spam protection. Please try again." },
      { status: 400 }
    );
  }

  try {
    const saved = await createEnquiry({
      full_name: parsed.data.full_name,
      email: parsed.data.email,
      company: parsed.data.company || "",
      project_type: parsed.data.project_type,
      budget_range: parsed.data.budget_range,
      timeline: parsed.data.timeline,
      description: parsed.data.description,
      reference_url: parsed.data.reference_url || null,
      privacy_consent: true,
    });

    return NextResponse.json(
      {
        ok: true,
        id: saved.id,
        storageMode: getRepositoryMode(),
        message:
          getRepositoryMode() === "supabase"
            ? "Your project brief has been saved to the studio database."
            : "Your project brief has been saved to the local studio server datastore (configure Supabase env vars for cloud persistence).",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/enquiries error:", err);
    return NextResponse.json(
      { error: "We could not save your enquiry right now. Please try again." },
      { status: 500 }
    );
  }
}
