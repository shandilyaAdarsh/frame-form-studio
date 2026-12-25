import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getBackendMode, getLocalAdminPassword } from "@/lib/supabase/config";

export async function GET() {
  const user = await getCurrentAdmin();
  const mode = getBackendMode();
  return NextResponse.json({
    authenticated: Boolean(user),
    user,
    mode,
    localPasswordConfigured: Boolean(getLocalAdminPassword()),
  });
}
