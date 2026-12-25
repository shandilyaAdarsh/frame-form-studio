import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { listServices } from "@/lib/data/repository";

export async function GET(request: Request) {
  const wantAll = new URL(request.url).searchParams.get("all") === "true";
  const admin = wantAll ? await getCurrentAdmin() : null;
  if (wantAll && !admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const services = await listServices({ includeUnpublished: Boolean(admin) });
  return NextResponse.json({ services });
}
