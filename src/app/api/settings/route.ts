import { NextResponse } from "next/server";
import { siteSettingsPatchSchema } from "@/lib/validation/schemas";
import {
  getRepositoryMode,
  getSiteSettings,
  updateSiteSettings,
} from "@/lib/data/repository";
import { getCurrentAdmin } from "@/lib/auth/session";

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({ settings, mode: getRepositoryMode() });
}

export async function PATCH(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const parsed = siteSettingsPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings payload." },
      { status: 400 }
    );
  }
  try {
    const settings = await updateSiteSettings(parsed.data);
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("PATCH /api/settings error:", err);
    return NextResponse.json(
      { error: "Could not update site settings." },
      { status: 500 }
    );
  }
}
