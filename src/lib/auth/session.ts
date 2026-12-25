import crypto from "crypto";
import { cookies } from "next/headers";
import type { AdminUser } from "@/types/studio";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import {
  getBackendMode,
  getLocalAdminPassword,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

export const ADMIN_COOKIE_NAME = "ff_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24h

function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  // Ephemeral deterministic secret only for non-production local sessions when unset
  const fallback =
    process.env.ADMIN_PASSWORD?.trim() || "frame-form-unconfigured-local-key";
  return crypto
    .createHash("sha256")
    .update(`ff-session::${fallback}`)
    .digest("hex");
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSignedSessionToken(user: AdminUser): string {
  const payload = {
    sub: user.id,
    email: user.email,
    display_name: user.display_name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySignedSessionToken(token: string): AdminUser | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, signature] = parts;
  if (!payloadB64 || !signature) return null;

  const expected = signPayload(payloadB64);
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as {
      sub: string;
      email: string;
      display_name: string;
      role: "owner" | "editor";
      exp: number;
    };
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!parsed.sub || !parsed.email) return null;
    return {
      id: parsed.sub,
      email: parsed.email,
      display_name: parsed.display_name || "Studio Director",
      role: parsed.role === "owner" ? "owner" : "editor",
    };
  } catch {
    return null;
  }
}

export function verifyLocalAdminCredentials(
  email: string,
  password: string
): AdminUser | null {
  const expectedPwd = getLocalAdminPassword();
  if (!expectedPwd) return null;

  const expectedEmail = (
    process.env.ADMIN_EMAIL?.trim() || "studio@frameandform.example"
  ).toLowerCase();

  const emailMatch = email.trim().toLowerCase() === expectedEmail;

  const pwdHashA = crypto.createHash("sha256").update(password).digest();
  const pwdHashB = crypto.createHash("sha256").update(expectedPwd).digest();
  const pwdMatch = crypto.timingSafeEqual(pwdHashA, pwdHashB);

  if (!emailMatch || !pwdMatch) return null;

  return {
    id: "local-admin",
    email: expectedEmail,
    display_name: "Studio Director",
    role: "owner",
  };
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  // 1. Supabase Auth path when Supabase is fully configured
  if (getBackendMode() === "supabase" && isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const adminClient = createSupabaseAdminClient();
    if (supabase && adminClient) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: adminRow } = await adminClient
          .from("admin_users")
          .select("id, email, display_name, role")
          .eq("user_id", user.id)
          .maybeSingle();
        if (adminRow) {
          return {
            id: adminRow.id,
            email: adminRow.email,
            display_name: adminRow.display_name,
            role: adminRow.role === "owner" ? "owner" : "editor",
          };
        }
      }
      return null;
    }
  }

  // 2. Signed HTTP-only cookie session in local mode
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySignedSessionToken(token);
}

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
