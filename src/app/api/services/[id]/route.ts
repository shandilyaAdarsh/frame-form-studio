import { NextResponse } from "next/server";
import { servicePatchSchema } from "@/lib/validation/schemas";
import { updateService } from "@/lib/data/repository";
import { getCurrentAdmin } from "@/lib/auth/session";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const parsed = servicePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service payload." },
      { status: 400 }
    );
  }
  try {
    const updated = await updateService(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    return NextResponse.json({ service: updated });
  } catch (err) {
    console.error("PATCH /api/services/[id] error:", err);
    return NextResponse.json(
      { error: "Could not update service." },
      { status: 500 }
    );
  }
}
