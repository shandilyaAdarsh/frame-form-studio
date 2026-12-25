import { NextResponse } from "next/server";
import { projectSchema } from "@/lib/validation/schemas";
import {
  createProject,
  getRepositoryMode,
  listProjects,
} from "@/lib/data/repository";
import { getCurrentAdmin } from "@/lib/auth/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const wantAll = url.searchParams.get("all") === "true";
  const admin = wantAll ? await getCurrentAdmin() : null;
  if (wantAll && !admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const projects = await listProjects({ includeUnpublished: Boolean(admin) });
    return NextResponse.json({ projects, mode: getRepositoryMode() });
  } catch (err) {
    console.error("GET /api/projects error:", err);
    return NextResponse.json(
      { error: "Unable to load projects." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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

  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid project fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const project = await createProject({
      ...parsed.data,
      seo_title: parsed.data.seo_title ?? null,
      seo_description: parsed.data.seo_description ?? null,
    });
    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create project.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
