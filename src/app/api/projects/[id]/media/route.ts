import { NextResponse } from "next/server";
import { projectMediaSchema } from "@/lib/validation/schemas";
import {
  addProjectMedia,
  deleteProjectMedia,
} from "@/lib/data/repository";
import { getCurrentAdmin } from "@/lib/auth/session";

export async function POST(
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
  const parsed = projectMediaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid media fields." },
      { status: 400 }
    );
  }
  try {
    const media = await addProjectMedia(id, parsed.data);
    return NextResponse.json({ media }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not add media.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const mediaId = new URL(request.url).searchParams.get("mediaId");
  if (!mediaId) {
    return NextResponse.json({ error: "mediaId query param required." }, { status: 400 });
  }
  try {
    const removed = await deleteProjectMedia(id, mediaId);
    if (!removed) {
      return NextResponse.json({ error: "Media item not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/projects/[id]/media error:", err);
    return NextResponse.json(
      { error: "Could not delete media item." },
      { status: 500 }
    );
  }
}
