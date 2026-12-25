import { NextResponse } from "next/server";
import { adminLoginSchema } from "@/lib/validation/schemas";
import {
  ADMIN_COOKIE_NAME,
  createSignedSessionToken,
  getAdminCookieOptions,
  verifyLocalAdminCredentials,
} from "@/lib/auth/session";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import {
  getBackendMode,
  getLocalAdminPassword,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials." },
      { status: 400 }
    );
  }

  // Supabase Auth path
  if (getBackendMode() === "supabase" && isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const adminClient = createSupabaseAdminClient();
    if (!supabase || !adminClient) {
      return NextResponse.json(
        { error: "Supabase authentication is not configured properly." },
        { status: 500 }
      );
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error || !data.user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }
    const { data: adminRow } = await adminClient
      .from("admin_users")
      .select("id, email, display_name, role")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (!adminRow) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "This account does not have studio admin authorization." },
        { status: 403 }
      );
    }
    return NextResponse.json({
      user: adminRow,
      mode: "supabase",
    });
  }

  // Local fallback session path
  if (!getLocalAdminPassword()) {
    return NextResponse.json(
      {
        error:
          "Admin login is locked until ADMIN_PASSWORD (min 6 chars) or Supabase credentials are configured in .env.local.",
      },
      { status: 503 }
    );
  }

  const user = verifyLocalAdminCredentials(
    parsed.data.email,
    parsed.data.password
  );
  if (!user) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const token = createSignedSessionToken(user);
  const res = NextResponse.json({ user, mode: "local" });
  res.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
  return res;
}
