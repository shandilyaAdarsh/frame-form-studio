import fs from "fs/promises";
import os from "os";
import path from "path";
import crypto from "crypto";
import type {
  BackendMode,
  Enquiry,
  EnquiryStatus,
  Project,
  ProjectMedia,
  ServiceItem,
  SiteSettings,
  StudioStore,
} from "@/types/studio";
import { SEED_STORE } from "@/lib/data/seed";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { getBackendMode } from "@/lib/supabase/config";

const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "store.json");
const TMP_STORE_PATH = path.join(os.tmpdir(), "frame-form-studio-data", "store.json");

const globalForStore = globalThis as typeof globalThis & {
  __frameStudioStoreCache?: StudioStore;
  __frameStudioStorePath?: string;
};

function isReadonlyDeployEnv(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.NOW_REGION
  );
}

function resolveStorePath(): string {
  if (globalForStore.__frameStudioStorePath) {
    return globalForStore.__frameStudioStorePath;
  }
  const resolved = process.env.FRAME_STORE_PATH
    ? path.resolve(process.env.FRAME_STORE_PATH)
    : isReadonlyDeployEnv()
      ? TMP_STORE_PATH
      : LOCAL_STORE_PATH;
  globalForStore.__frameStudioStorePath = resolved;
  return resolved;
}

function cloneSeed(): StudioStore {
  return JSON.parse(JSON.stringify(SEED_STORE)) as StudioStore;
}

async function readLocalStore(): Promise<StudioStore> {
  const storePath = resolveStorePath();
  try {
    const raw = await fs.readFile(storePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<StudioStore>;
    const seed = cloneSeed();
    const store: StudioStore = {
      projects: Array.isArray(parsed.projects) ? parsed.projects : seed.projects,
      services: Array.isArray(parsed.services) ? parsed.services : seed.services,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      site_settings: parsed.site_settings
        ? { ...seed.site_settings, ...parsed.site_settings }
        : seed.site_settings,
    };
    globalForStore.__frameStudioStoreCache = store;
    return store;
  } catch {
    if (globalForStore.__frameStudioStoreCache) {
      return globalForStore.__frameStudioStoreCache;
    }
    const seed = cloneSeed();
    globalForStore.__frameStudioStoreCache = seed;
    await writeLocalStore(seed);
    return seed;
  }
}

async function writeLocalStore(store: StudioStore): Promise<void> {
  globalForStore.__frameStudioStoreCache = store;
  const candidatePaths = Array.from(new Set([resolveStorePath(), TMP_STORE_PATH]));
  for (const targetPath of candidatePaths) {
    try {
      const dir = path.dirname(targetPath);
      await fs.mkdir(dir, { recursive: true });
      const tempPath = `${targetPath}.${crypto.randomUUID()}.tmp`;
      await fs.writeFile(tempPath, JSON.stringify(store, null, 2), "utf8");
      await fs.rename(tempPath, targetPath);
      globalForStore.__frameStudioStorePath = targetPath;
      return;
    } catch {
      // Read-only filesystem (such as /var/task on Vercel) — try tmpdir or keep in-memory cache
    }
  }
}

export function getRepositoryMode(): BackendMode {
  return getBackendMode();
}

// -----------------------------------------------------------------------------
// Site Settings
// -----------------------------------------------------------------------------
export async function getSiteSettings(): Promise<SiteSettings> {
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", "primary")
        .maybeSingle();
      if (!error && data) {
        return data as SiteSettings;
      }
    }
  }
  const store = await readLocalStore();
  return store.site_settings;
}

export async function updateSiteSettings(
  patch: Partial<Omit<SiteSettings, "id" | "updated_at">>
): Promise<SiteSettings> {
  const now = new Date().toISOString();
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await supabase
      .from("site_settings")
      .upsert({ id: "primary", ...patch, updated_at: now })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }
  const store = await readLocalStore();
  store.site_settings = {
    ...store.site_settings,
    ...patch,
    updated_at: now,
  };
  await writeLocalStore(store);
  return store.site_settings;
}

// -----------------------------------------------------------------------------
// Projects & Media
// -----------------------------------------------------------------------------
export async function listProjects(options?: {
  includeUnpublished?: boolean;
}): Promise<Project[]> {
  const includeUnpublished = Boolean(options?.includeUnpublished);

  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      let query = supabase
        .from("projects")
        .select("*, project_media(*)")
        .order("sort_order", { ascending: true });
      if (!includeUnpublished) {
        query = query.eq("published", true);
      }
      const { data, error } = await query;
      if (!error && data) {
        return data.map((row) => {
          const mediaRows = Array.isArray(row.project_media)
            ? ([...row.project_media].sort(
                (a: ProjectMedia, b: ProjectMedia) => a.sort_order - b.sort_order
              ) as ProjectMedia[])
            : [];
          const { project_media: _ignored, ...rest } = row as Project & {
            project_media?: ProjectMedia[];
          };
          void _ignored;
          return { ...rest, media: mediaRows };
        });
      }
    }
  }

  const store = await readLocalStore();
  const filtered = includeUnpublished
    ? store.projects
    : store.projects.filter((p) => p.published);
  return [...filtered]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((p) => ({
      ...p,
      media: [...(p.media || [])].sort((a, b) => a.sort_order - b.sort_order),
    }));
}

export async function getProjectBySlug(
  slug: string,
  options?: { includeUnpublished?: boolean }
): Promise<Project | null> {
  const projects = await listProjects(options);
  return projects.find((p) => p.slug === slug) || null;
}

export async function getProjectById(id: string): Promise<Project | null> {
  const projects = await listProjects({ includeUnpublished: true });
  return projects.find((p) => p.id === id) || null;
}

export async function createProject(
  input: Omit<Project, "id" | "media" | "created_at" | "updated_at">
): Promise<Project> {
  const now = new Date().toISOString();
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await supabase
      .from("projects")
      .insert({ ...input, created_at: now, updated_at: now })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { ...(data as Project), media: [] };
  }

  const store = await readLocalStore();
  if (store.projects.some((p) => p.slug === input.slug)) {
    throw new Error("A project with this slug already exists.");
  }
  const project: Project = {
    ...input,
    id: `proj-${crypto.randomUUID().slice(0, 8)}`,
    media: [],
    created_at: now,
    updated_at: now,
  };
  store.projects.push(project);
  await writeLocalStore(store);
  return project;
}

export async function updateProject(
  id: string,
  patch: Partial<Omit<Project, "id" | "media" | "created_at" | "updated_at">>
): Promise<Project | null> {
  const now = new Date().toISOString();
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await supabase
      .from("projects")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select("*, project_media(*)")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    const { project_media: _ignored, ...rest } = data as Project & {
      project_media?: ProjectMedia[];
    };
    return {
      ...rest,
      media: Array.isArray(_ignored) ? _ignored : [],
    };
  }

  const store = await readLocalStore();
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const existing = store.projects[idx]!;
  if (
    patch.slug &&
    patch.slug !== existing.slug &&
    store.projects.some((p) => p.slug === patch.slug && p.id !== id)
  ) {
    throw new Error("Another project already uses this slug.");
  }
  const updated: Project = {
    ...existing,
    ...patch,
    updated_at: now,
  };
  store.projects[idx] = updated;
  await writeLocalStore(store);
  return updated;
}

export async function deleteProject(id: string): Promise<boolean> {
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  const store = await readLocalStore();
  const next = store.projects.filter((p) => p.id !== id);
  if (next.length === store.projects.length) return false;
  store.projects = next;
  await writeLocalStore(store);
  return true;
}

export async function addProjectMedia(
  projectId: string,
  input: Omit<ProjectMedia, "id" | "project_id" | "created_at">
): Promise<ProjectMedia> {
  const now = new Date().toISOString();
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await supabase
      .from("project_media")
      .insert({ ...input, project_id: projectId, created_at: now })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ProjectMedia;
  }

  const store = await readLocalStore();
  const project = store.projects.find((p) => p.id === projectId);
  if (!project) throw new Error("Project not found.");
  const item: ProjectMedia = {
    ...input,
    id: `media-${crypto.randomUUID().slice(0, 8)}`,
    project_id: projectId,
    created_at: now,
  };
  project.media.push(item);
  project.updated_at = now;
  await writeLocalStore(store);
  return item;
}

export async function deleteProjectMedia(
  projectId: string,
  mediaId: string
): Promise<boolean> {
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { error } = await supabase
      .from("project_media")
      .delete()
      .eq("id", mediaId)
      .eq("project_id", projectId);
    if (error) throw new Error(error.message);
    return true;
  }

  const store = await readLocalStore();
  const project = store.projects.find((p) => p.id === projectId);
  if (!project) return false;
  const before = project.media.length;
  project.media = project.media.filter((m) => m.id !== mediaId);
  if (project.media.length === before) return false;
  project.updated_at = new Date().toISOString();
  await writeLocalStore(store);
  return true;
}

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------
export async function listServices(options?: {
  includeUnpublished?: boolean;
}): Promise<ServiceItem[]> {
  const includeUnpublished = Boolean(options?.includeUnpublished);
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      let query = supabase
        .from("services")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!includeUnpublished) query = query.eq("published", true);
      const { data, error } = await query;
      if (!error && data) return data as ServiceItem[];
    }
  }
  const store = await readLocalStore();
  const rows = includeUnpublished
    ? store.services
    : store.services.filter((s) => s.published);
  return [...rows].sort((a, b) => a.sort_order - b.sort_order);
}

export async function updateService(
  id: string,
  patch: Partial<Omit<ServiceItem, "id" | "code" | "slug" | "updated_at">>
): Promise<ServiceItem | null> {
  const now = new Date().toISOString();
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await supabase
      .from("services")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data as ServiceItem | null;
  }

  const store = await readLocalStore();
  const idx = store.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const updated: ServiceItem = {
    ...store.services[idx]!,
    ...patch,
    updated_at: now,
  };
  store.services[idx] = updated;
  await writeLocalStore(store);
  return updated;
}

// -----------------------------------------------------------------------------
// Enquiries
// -----------------------------------------------------------------------------
export async function createEnquiry(
  input: Omit<Enquiry, "id" | "status" | "internal_notes" | "created_at" | "updated_at">
): Promise<Enquiry> {
  const now = new Date().toISOString();
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await supabase
      .from("enquiries")
      .insert({
        ...input,
        status: "new",
        internal_notes: "",
        created_at: now,
        updated_at: now,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Enquiry;
  }

  const store = await readLocalStore();
  const enquiry: Enquiry = {
    ...input,
    id: `enq-${crypto.randomUUID().slice(0, 8)}`,
    status: "new",
    internal_notes: "",
    created_at: now,
    updated_at: now,
  };
  store.enquiries.unshift(enquiry);
  await writeLocalStore(store);
  return enquiry;
}

export async function listEnquiries(): Promise<Enquiry[]> {
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as Enquiry[];
  }
  const store = await readLocalStore();
  return [...store.enquiries].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
  );
}

export async function updateEnquiry(
  id: string,
  patch: { status?: EnquiryStatus; internal_notes?: string }
): Promise<Enquiry | null> {
  const now = new Date().toISOString();
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await supabase
      .from("enquiries")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data as Enquiry | null;
  }
  const store = await readLocalStore();
  const idx = store.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  const updated: Enquiry = {
    ...store.enquiries[idx]!,
    ...patch,
    updated_at: now,
  };
  store.enquiries[idx] = updated;
  await writeLocalStore(store);
  return updated;
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  if (getBackendMode() === "supabase") {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase admin client unavailable.");
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }
  const store = await readLocalStore();
  const next = store.enquiries.filter((e) => e.id !== id);
  if (next.length === store.enquiries.length) return false;
  store.enquiries = next;
  await writeLocalStore(store);
  return true;
}
