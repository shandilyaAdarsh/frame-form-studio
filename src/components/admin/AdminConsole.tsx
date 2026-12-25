"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Save,
  Trash2,
} from "lucide-react";
import type {
  AdminUser,
  BackendMode,
  Enquiry,
  EnquiryStatus,
  LayoutVariant,
  Project,
  ServiceItem,
  SiteSettings,
} from "@/types/studio";
import { ENQUIRY_STATUSES, LAYOUT_VARIANTS } from "@/lib/validation/schemas";
import { cn, formatDateShort, sanitizeSlug } from "@/lib/utils/cn";

type Tab = "projects" | "services" | "enquiries" | "settings";

interface AdminConsoleProps {
  initialUser: AdminUser | null;
  backendMode: BackendMode;
  localPasswordConfigured: boolean;
  initialProjects: Project[];
  initialServices: ServiceItem[];
  initialEnquiries: Enquiry[];
  initialSettings: SiteSettings | null;
}

const EMPTY_PROJECT_DRAFT = {
  title: "",
  slug: "",
  category: "Brand & Identity",
  year: 2026,
  short_description: "",
  is_conceptual: true,
  featured: false,
  published: false,
  sort_order: 10,
  layout_variant: "asymmetric-left" as LayoutVariant,
  cover_image: "/images/hero-cinema.jpg",
  cover_alt: "Editorial visual plate",
  accent_label: "CONCEPT STUDY",
  intro: "",
  challenge: "",
  concept_direction: "",
  design_development: "",
  servicesText: "Brand & Identity, Creative Direction",
  deliverablesText: "Visual identity system, Design manual",
};

export function AdminConsole({
  initialUser,
  backendMode,
  localPasswordConfigured,
  initialProjects,
  initialServices,
  initialEnquiries,
  initialSettings,
}: AdminConsoleProps) {
  const [user, setUser] = useState<AdminUser | null>(initialUser);
  const [tab, setTab] = useState<Tab>("projects");

  // Login form state
  const [email, setEmail] = useState("studio@frameandform.example");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard data state
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [settings, setSettings] = useState<SiteSettings | null>(initialSettings);

  // Feedback toast
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Project editor state
  const [showNewProject, setShowNewProject] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectDraft, setProjectDraft] = useState(EMPTY_PROJECT_DRAFT);
  const [savingProject, setSavingProject] = useState(false);

  // Media adder state
  const [mediaTargetProjectId, setMediaTargetProjectId] = useState<string | null>(null);
  const [mediaUrl, setMediaUrl] = useState("/images/studio-architecture.jpg");
  const [mediaAlt, setMediaAlt] = useState("");
  const [mediaCaption, setMediaCaption] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [mediaAspect, setMediaAspect] = useState<"16/9" | "4/5" | "4/3" | "1/1" | "21/9">("16/9");

  const flash = (kind: "ok" | "err", text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 4500);
  };

  const refreshAll = async () => {
    const [pRes, sRes, eRes, stRes] = await Promise.all([
      fetch("/api/projects?all=true"),
      fetch("/api/services?all=true"),
      fetch("/api/enquiries"),
      fetch("/api/settings"),
    ]);
    if (pRes.ok) {
      const pd = (await pRes.json()) as { projects: Project[] };
      setProjects(pd.projects);
    }
    if (sRes.ok) {
      const sd = (await sRes.json()) as { services: ServiceItem[] };
      setServices(sd.services);
    }
    if (eRes.ok) {
      const ed = (await eRes.json()) as { enquiries: Enquiry[] };
      setEnquiries(ed.enquiries);
    }
    if (stRes.ok) {
      const std = (await stRes.json()) as { settings: SiteSettings };
      setSettings(std.settings);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !data.user) {
        setAuthError(data.error || "Sign-in failed.");
        return;
      }
      setUser(data.user);
      setPassword("");
      await refreshAll();
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setUser(null);
    setProjects([]);
    setServices([]);
    setEnquiries([]);
    setSettings(null);
  };

  const openEditProject = (p: Project) => {
    setEditingProjectId(p.id);
    setShowNewProject(true);
    setProjectDraft({
      title: p.title,
      slug: p.slug,
      category: p.category,
      year: p.year,
      short_description: p.short_description,
      is_conceptual: p.is_conceptual,
      featured: p.featured,
      published: p.published,
      sort_order: p.sort_order,
      layout_variant: p.layout_variant,
      cover_image: p.cover_image,
      cover_alt: p.cover_alt,
      accent_label: p.accent_label,
      intro: p.intro,
      challenge: p.challenge,
      concept_direction: p.concept_direction,
      design_development: p.design_development,
      servicesText: p.services.join(", "),
      deliverablesText: p.deliverables.join(", "),
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProject(true);
    const payload = {
      title: projectDraft.title,
      slug: projectDraft.slug || sanitizeSlug(projectDraft.title),
      category: projectDraft.category,
      year: Number(projectDraft.year),
      short_description: projectDraft.short_description,
      is_conceptual: projectDraft.is_conceptual,
      featured: projectDraft.featured,
      published: projectDraft.published,
      sort_order: Number(projectDraft.sort_order),
      layout_variant: projectDraft.layout_variant,
      cover_image: projectDraft.cover_image,
      cover_alt: projectDraft.cover_alt,
      accent_label: projectDraft.accent_label,
      intro: projectDraft.intro,
      challenge: projectDraft.challenge,
      concept_direction: projectDraft.concept_direction,
      design_development: projectDraft.design_development,
      services: projectDraft.servicesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      deliverables: projectDraft.deliverablesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      const res = await fetch(
        editingProjectId
          ? `/api/projects/${editingProjectId}`
          : "/api/projects",
        {
          method: editingProjectId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { project?: Project; error?: string };
      if (!res.ok) {
        flash("err", data.error || "Could not save project.");
        return;
      }
      flash("ok", editingProjectId ? "Project updated." : "Project created.");
      setShowNewProject(false);
      setEditingProjectId(null);
      setProjectDraft(EMPTY_PROJECT_DRAFT);
      await refreshAll();
    } catch {
      flash("err", "Network error saving project.");
    } finally {
      setSavingProject(false);
    }
  };

  const toggleProjectPublished = async (p: Project) => {
    const res = await fetch(`/api/projects/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !p.published }),
    });
    if (res.ok) {
      flash("ok", p.published ? "Project unpublished." : "Project published.");
      await refreshAll();
    } else {
      flash("err", "Failed to update publish status.");
    }
  };

  const handleDeleteProject = async (id: string) => {
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      flash("ok", "Project deleted.");
      await refreshAll();
    } else {
      flash("err", "Could not delete project.");
    }
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaTargetProjectId) return;
    const res = await fetch(`/api/projects/${mediaTargetProjectId}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        media_type: mediaType,
        url: mediaUrl,
        alt_text: mediaAlt,
        caption: mediaCaption,
        aspect_ratio: mediaAspect,
        sort_order: 10,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (res.ok) {
      flash("ok", "Media frame added.");
      setMediaTargetProjectId(null);
      setMediaAlt("");
      setMediaCaption("");
      await refreshAll();
    } else {
      flash("err", data.error || "Failed to add media.");
    }
  };

  const handleDeleteMedia = async (projectId: string, mediaId: string) => {
    const res = await fetch(
      `/api/projects/${projectId}/media?mediaId=${encodeURIComponent(mediaId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      flash("ok", "Media frame removed.");
      await refreshAll();
    }
  };

  const handleSaveService = async (service: ServiceItem) => {
    const res = await fetch(`/api/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: service.title,
        summary: service.summary,
        description: service.description,
        published: service.published,
        deliverables: service.deliverables,
      }),
    });
    if (res.ok) {
      flash("ok", `${service.title} saved.`);
      await refreshAll();
    } else {
      flash("err", "Could not save service.");
    }
  };

  const handleUpdateEnquiry = async (
    id: string,
    patch: { status?: EnquiryStatus; internal_notes?: string }
  ) => {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      flash("ok", "Enquiry updated.");
      await refreshAll();
    } else {
      flash("err", "Could not update enquiry.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand_name: settings.brand_name,
        tagline: settings.tagline,
        hero_headline: settings.hero_headline,
        hero_subcopy: settings.hero_subcopy,
        manifesto_headline: settings.manifesto_headline,
        studio_headline: settings.studio_headline,
        contact_headline: settings.contact_headline,
        contact_email: settings.contact_email,
        availability_label: settings.availability_label,
      }),
    });
    if (res.ok) {
      flash("ok", "Site settings saved.");
    } else {
      flash("err", "Could not update site settings.");
    }
  };

  // Unauthenticated sign-in gate
  if (!user) {
    return (
      <div className="mx-auto flex min-h-[85vh] max-w-lg flex-col justify-center px-6 py-32">
        <div className="border border-hairline bg-surface p-8 md:p-10 space-y-6">
          <div className="flex items-center gap-2.5 text-lime">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <p className="ff-mono-label">Protected Studio Console</p>
          </div>
          <h1 className="ff-display text-4xl font-black text-ivory">
            ADMIN<br />SIGN IN.
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            Active backend:{" "}
            <span className="text-ivory font-medium">
              {backendMode === "supabase"
                ? "Supabase Auth & Postgres (RLS)"
                : "Local Server Session (.data/store.json)"}
            </span>
          </p>

          {backendMode === "local" && !localPasswordConfigured ? (
            <div className="border border-amber-400/40 bg-amber-950/30 p-4 text-xs leading-relaxed text-amber-100">
              Admin authentication is safely locked. Set{" "}
              <code className="text-lime">ADMIN_PASSWORD</code> (6+ chars) in{" "}
              <code className="text-lime">.env.local</code> (or configure Supabase
              variables) and restart the server to sign in.
            </div>
          ) : null}

          {authError ? (
            <div
              role="alert"
              className="border border-red-400/50 bg-red-950/30 p-3.5 text-xs text-red-200"
            >
              {authError}
            </div>
          ) : null}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block ff-mono-label text-[10px] text-ivory/80 mb-2">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-ivory focus:border-lime focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="block ff-mono-label text-[10px] text-ivory/80 mb-2">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-ivory focus:border-lime focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full items-center justify-center gap-2 bg-lime px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-obsidian uppercase transition-colors hover:bg-ivory disabled:opacity-50"
            >
              {authLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Sign In to Console"
              )}
            </button>
          </form>

          <Link
            href="/"
            className="block text-center ff-mono-label text-[10px] text-muted hover:text-ivory pt-2"
          >
            ← Return to public website
          </Link>
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full border border-hairline bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-lime focus:outline-none";

  return (
    <div className="mx-auto max-w-[1440px] px-6 pb-28 pt-28 md:px-10 md:pt-32">
      {/* Header */}
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-hairline pb-7 md:flex-row md:items-end">
        <div>
          <p className="ff-mono-label text-lime mb-2">
            STUDIO CONSOLE · {backendMode.toUpperCase()} MODE
          </p>
          <h1 className="ff-display text-4xl font-black text-ivory md:text-5xl">
            FRAME / FORM CMS
          </h1>
          <p className="mt-2 text-xs text-muted">
            Signed in as <span className="text-ivory">{user.email}</span> ({user.role})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 border border-hairline px-4 py-2.5 ff-mono-label text-[10px] text-ivory hover:border-lime hover:text-lime"
          >
            View Live Site
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 border border-hairline px-4 py-2.5 ff-mono-label text-[10px] text-muted hover:border-red-400/60 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {notice ? (
        <div
          role="status"
          className={cn(
            "mb-6 border p-3.5 ff-mono-label text-[11px]",
            notice.kind === "ok"
              ? "border-lime/50 bg-lime/10 text-lime"
              : "border-red-400/50 bg-red-950/30 text-red-200"
          )}
        >
          {notice.text}
        </div>
      ) : null}

      {/* Tabs */}
      <div className="mb-10 flex flex-wrap gap-2 border-b border-hairline pb-4">
        {(
          [
            { id: "projects", label: `Projects (${projects.length})` },
            { id: "services", label: `Services (${services.length})` },
            { id: "enquiries", label: `Enquiries (${enquiries.length})` },
            { id: "settings", label: "Site Settings" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "border px-4 py-2.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors",
              tab === item.id
                ? "border-lime bg-lime text-obsidian font-semibold"
                : "border-hairline text-ivory/80 hover:border-ivory/40"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* PROJECTS TAB */}
      {tab === "projects" ? (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="ff-display text-2xl font-black text-ivory">
              Case Studies &amp; Media
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingProjectId(null);
                setProjectDraft(EMPTY_PROJECT_DRAFT);
                setShowNewProject((v) => !v);
              }}
              className="inline-flex items-center gap-2 bg-lime px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-obsidian uppercase hover:bg-ivory"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              {showNewProject ? "Close Editor" : "New Project"}
            </button>
          </div>

          {showNewProject ? (
            <form
              onSubmit={handleSaveProject}
              className="border border-lime/40 bg-surface p-6 space-y-5"
            >
              <h3 className="ff-mono-label text-lime">
                {editingProjectId ? "Edit Project" : "Create New Case Study"}
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Title *</label>
                  <input
                    required
                    value={projectDraft.title}
                    onChange={(e) =>
                      setProjectDraft((d) => ({
                        ...d,
                        title: e.target.value,
                        slug: editingProjectId ? d.slug : sanitizeSlug(e.target.value),
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Slug *</label>
                  <input
                    required
                    value={projectDraft.slug}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, slug: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Category *</label>
                  <input
                    required
                    value={projectDraft.category}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, category: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Year</label>
                  <input
                    type="number"
                    required
                    value={projectDraft.year}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, year: Number(e.target.value) }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Layout Variant</label>
                  <select
                    value={projectDraft.layout_variant}
                    onChange={(e) =>
                      setProjectDraft((d) => ({
                        ...d,
                        layout_variant: e.target.value as LayoutVariant,
                      }))
                    }
                    className={inputCls}
                  >
                    {LAYOUT_VARIANTS.map((v) => (
                      <option key={v} value={v} className="bg-obsidian">{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Cover Image URL *</label>
                  <input
                    required
                    value={projectDraft.cover_image}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, cover_image: e.target.value }))}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Short Description *</label>
                  <textarea
                    required
                    rows={2}
                    value={projectDraft.short_description}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, short_description: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Cover Alt Text *</label>
                  <textarea
                    required
                    rows={2}
                    value={projectDraft.cover_alt}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, cover_alt: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Introduction *</label>
                  <textarea
                    required
                    rows={2}
                    value={projectDraft.intro}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, intro: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Creative Challenge *</label>
                  <textarea
                    required
                    rows={2}
                    value={projectDraft.challenge}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, challenge: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Concept Direction *</label>
                  <textarea
                    required
                    rows={2}
                    value={projectDraft.concept_direction}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, concept_direction: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Design Development *</label>
                  <textarea
                    required
                    rows={2}
                    value={projectDraft.design_development}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, design_development: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Services (comma separated)</label>
                  <input
                    required
                    value={projectDraft.servicesText}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, servicesText: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Deliverables (comma separated)</label>
                  <input
                    required
                    value={projectDraft.deliverablesText}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, deliverablesText: e.target.value }))}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs text-ivory/80">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={projectDraft.published}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, published: e.target.checked }))}
                    className="accent-lime"
                  />
                  Published
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={projectDraft.featured}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, featured: e.target.checked }))}
                    className="accent-lime"
                  />
                  Featured on homepage
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={projectDraft.is_conceptual}
                    onChange={(e) => setProjectDraft((d) => ({ ...d, is_conceptual: e.target.checked }))}
                    className="accent-lime"
                  />
                  Conceptual label
                </label>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingProject}
                  className="inline-flex items-center gap-2 bg-lime px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-obsidian uppercase hover:bg-ivory disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingProject ? "Saving..." : editingProjectId ? "Update Project" : "Create Project"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewProject(false)}
                  className="px-4 py-2.5 ff-mono-label text-[10px] text-muted hover:text-ivory"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : null}

          <div className="space-y-4">
            {projects.map((p) => (
              <div
                key={p.id}
                className="border border-hairline bg-surface/50 p-5 md:p-6 space-y-4"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 ff-mono-label text-[10px]">
                      <span className={p.published ? "text-lime" : "text-muted"}>
                        {p.published ? "PUBLISHED" : "DRAFT"}
                      </span>
                      <span className="text-muted">· {p.year} · /{p.slug}</span>
                    </div>
                    <h3 className="ff-display text-2xl font-black text-ivory">
                      {p.title}
                    </h3>
                    <p className="text-xs text-muted">{p.category}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 md:flex-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleProjectPublished(p)}
                      className="inline-flex items-center gap-1.5 border border-hairline px-3 py-2 ff-mono-label text-[10px] text-ivory hover:border-lime whitespace-nowrap"
                    >
                      {p.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {p.published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaTargetProjectId(mediaTargetProjectId === p.id ? null : p.id)}
                      className="inline-flex items-center gap-1.5 border border-hairline px-3 py-2 ff-mono-label text-[10px] text-ivory hover:border-lime whitespace-nowrap"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      Media ({p.media.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditProject(p)}
                      className="border border-hairline px-3 py-2 ff-mono-label text-[10px] text-ivory hover:border-lime whitespace-nowrap"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(p.id)}
                      className="border border-hairline p-2 text-muted hover:border-red-400/60 hover:text-red-300 shrink-0"
                      aria-label={`Delete ${p.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {mediaTargetProjectId === p.id ? (
                  <div className="border-t border-hairline pt-4 space-y-4">
                    <div className="space-y-2">
                      {p.media.map((m) => (
                        <div key={m.id} className="flex items-center justify-between gap-4 border border-hairline/70 bg-obsidian px-3 py-2 text-xs">
                          <span className="truncate text-ivory/80">
                            [{m.media_type.toUpperCase()} · {m.aspect_ratio}] {m.url}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(p.id, m.id)}
                            className="text-red-300 hover:text-red-200 ff-mono-label text-[9px]"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                    <form onSubmit={handleAddMedia} className="grid grid-cols-1 gap-3 md:grid-cols-5">
                      <input
                        required
                        placeholder="/images/..."
                        value={mediaUrl}
                        onChange={(e) => setMediaUrl(e.target.value)}
                        className={inputCls}
                      />
                      <input
                        required
                        placeholder="Alt text"
                        value={mediaAlt}
                        onChange={(e) => setMediaAlt(e.target.value)}
                        className={inputCls}
                      />
                      <input
                        placeholder="Caption"
                        value={mediaCaption}
                        onChange={(e) => setMediaCaption(e.target.value)}
                        className={inputCls}
                      />
                      <div className="flex gap-2">
                        <select
                          value={mediaType}
                          onChange={(e) => setMediaType(e.target.value as "image" | "video")}
                          className={inputCls}
                        >
                          <option value="image" className="bg-obsidian">image</option>
                          <option value="video" className="bg-obsidian">video</option>
                        </select>
                        <select
                          value={mediaAspect}
                          onChange={(e) =>
                            setMediaAspect(e.target.value as "16/9" | "4/5" | "4/3" | "1/1" | "21/9")
                          }
                          className={inputCls}
                        >
                          <option value="16/9" className="bg-obsidian">16/9</option>
                          <option value="4/5" className="bg-obsidian">4/5</option>
                          <option value="4/3" className="bg-obsidian">4/3</option>
                          <option value="1/1" className="bg-obsidian">1/1</option>
                          <option value="21/9" className="bg-obsidian">21/9</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="bg-lime px-4 py-2 font-mono text-[10px] font-semibold uppercase text-obsidian hover:bg-ivory"
                      >
                        Add Media
                      </button>
                    </form>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* SERVICES TAB */}
      {tab === "services" ? (
        <div className="space-y-5">
          {services.map((srv, idx) => (
            <div key={srv.id} className="border border-hairline bg-surface/50 p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="ff-mono-label text-lime">{srv.code} — {srv.slug}</p>
                <label className="flex items-center gap-2 text-xs text-ivory/80">
                  <input
                    type="checkbox"
                    checked={srv.published}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx] = { ...srv, published: e.target.checked };
                      setServices(next);
                    }}
                    className="accent-lime"
                  />
                  Published
                </label>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  value={srv.title}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...srv, title: e.target.value };
                    setServices(next);
                  }}
                  className={inputCls}
                />
                <input
                  value={srv.summary}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...srv, summary: e.target.value };
                    setServices(next);
                  }}
                  className={inputCls}
                />
              </div>
              <textarea
                rows={2}
                value={srv.description}
                onChange={(e) => {
                  const next = [...services];
                  next[idx] = { ...srv, description: e.target.value };
                  setServices(next);
                }}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => handleSaveService(srv)}
                className="inline-flex items-center gap-2 bg-lime px-4 py-2 font-mono text-[10px] font-semibold uppercase text-obsidian hover:bg-ivory"
              >
                <Save className="h-3.5 w-3.5" />
                Save Service
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {/* ENQUIRIES TAB */}
      {tab === "enquiries" ? (
        <div className="space-y-4">
          {enquiries.length === 0 ? (
            <div className="border border-hairline bg-surface/40 p-12 text-center">
              <p className="ff-display text-2xl font-black text-ivory">No enquiries yet.</p>
              <p className="mt-2 text-sm text-muted">
                Submissions sent through /contact or the homepage form will appear here.
              </p>
            </div>
          ) : (
            enquiries.map((enq) => (
              <div key={enq.id} className="border border-hairline bg-surface/50 p-6 space-y-4">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 ff-mono-label text-[10px]">
                      <span className="text-lime">{enq.project_type}</span>
                      <span className="text-muted">{enq.budget_range}</span>
                      <span className="text-muted">{enq.timeline}</span>
                      <span className="text-muted">{formatDateShort(enq.created_at)}</span>
                    </div>
                    <h3 className="mt-1 font-display text-2xl font-bold text-ivory">
                      {enq.full_name}{" "}
                      {enq.company ? <span className="text-muted font-normal">— {enq.company}</span> : null}
                    </h3>
                    <p className="text-xs text-lime/90">{enq.email}</p>
                  </div>

                  <select
                    value={enq.status}
                    onChange={(e) =>
                      handleUpdateEnquiry(enq.id, { status: e.target.value as EnquiryStatus })
                    }
                    className="border border-hairline bg-obsidian px-3 py-2 font-mono text-[10px] uppercase text-ivory focus:border-lime focus:outline-none"
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-obsidian">{st}</option>
                    ))}
                  </select>
                </div>

                <p className="text-sm leading-relaxed text-ivory/85">{enq.description}</p>
                {enq.reference_url ? (
                  <a
                    href={enq.reference_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 ff-mono-label text-[10px] text-lime hover:text-ivory"
                  >
                    Reference link <ArrowUpRight className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            ))
          )}
        </div>
      ) : null}

      {/* SITE SETTINGS TAB */}
      {tab === "settings" && settings ? (
        <form onSubmit={handleSaveSettings} className="max-w-3xl border border-hairline bg-surface/50 p-6 md:p-8 space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Brand Name</label>
              <input
                value={settings.brand_name}
                onChange={(e) => setSettings({ ...settings, brand_name: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Tagline</label>
              <input
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Contact Email</label>
              <input
                type="email"
                value={settings.contact_email}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Availability Label</label>
              <input
                value={settings.availability_label}
                onChange={(e) => setSettings({ ...settings, availability_label: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="ff-mono-label text-[10px] text-muted block mb-1.5">Hero Subcopy</label>
            <textarea
              rows={3}
              value={settings.hero_subcopy}
              onChange={(e) => setSettings({ ...settings, hero_subcopy: e.target.value })}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-lime px-6 py-3 font-mono text-[11px] font-semibold uppercase text-obsidian hover:bg-ivory"
          >
            <Save className="h-4 w-4" />
            Save Site Settings
          </button>
        </form>
      ) : null}
    </div>
  );
}
