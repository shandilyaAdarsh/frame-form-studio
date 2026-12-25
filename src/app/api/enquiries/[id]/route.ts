import { NextResponse } from "next/server";
import { enquiryPatchSchema } from "@/lib/validation/schemas";
import { deleteEnquiry, updateEnquiry } from "@/lib/data/repository";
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
  const parsed = enquiryPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation error." },
      { status: 400 }
    );
  }
  try {
    const updated = await updateEnquiry(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ enquiry: updated });
  } catch (err) {
    console.error("PATCH /api/enquiries/[id] error:", err);
    return NextResponse.json(
      { error: "Could not update enquiry." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const removed = await deleteEnquiry(id);
    if (!removed) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/enquiries/[id] error:", err);
    return NextResponse.json(
      { error: "Could not delete enquiry." },
      { status: 500 }
    );
  }
}
