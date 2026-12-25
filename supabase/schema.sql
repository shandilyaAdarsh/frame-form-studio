-- ==============================================================================
-- FRAME / FORM — Supabase Postgres Schema & Row Level Security
-- ==============================================================================
-- Run this script in your Supabase SQL Editor to provision all studio tables,
-- indexes, updated_at triggers, and strict Row Level Security policies.
-- ==============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger for automatic updated_at timestamps
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ------------------------------------------------------------------------------
-- 1. admin_users
-- ------------------------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  email text unique not null,
  display_name text not null default 'Studio Director',
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default timezone('utc', now())
);

-- Helper to verify whether the current authenticated user is a studio admin
create or replace function public.is_studio_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- ------------------------------------------------------------------------------
-- 2. projects
-- ------------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  year integer not null,
  short_description text not null,
  is_conceptual boolean not null default true,
  featured boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  layout_variant text not null default 'full-cinematic'
    check (layout_variant in ('full-cinematic', 'vertical-editorial', 'asymmetric-left', 'asymmetric-right', 'gallery-spread')),
  cover_image text not null,
  cover_alt text not null,
  accent_label text not null default 'CONCEPT STUDY',
  intro text not null,
  challenge text not null,
  concept_direction text not null,
  design_development text not null,
  services text[] not null default '{}',
  deliverables text[] not null default '{}',
  seo_title text,
  seo_description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_projects_published_sort on public.projects (published, sort_order asc);
create index if not exists idx_projects_slug on public.projects (slug);

create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 3. project_media
-- ------------------------------------------------------------------------------
create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  url text not null,
  alt_text text not null,
  caption text not null default '',
  aspect_ratio text not null default '16/9' check (aspect_ratio in ('16/9', '4/5', '4/3', '1/1', '21/9')),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_project_media_project on public.project_media (project_id, sort_order asc);

-- ------------------------------------------------------------------------------
-- 4. services
-- ------------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  slug text unique not null,
  title text not null,
  short_title text not null,
  summary text not null,
  description text not null,
  deliverables text[] not null default '{}',
  ideal_for text not null default '',
  media_image text not null,
  media_alt text not null,
  accent_note text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 5. enquiries
-- ------------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  company text not null default '',
  project_type text not null check (
    project_type in (
      'Branding',
      'Website / Digital Product',
      'Video Production',
      'Social Media Campaign',
      'Creative Strategy',
      'Other'
    )
  ),
  budget_range text not null,
  timeline text not null,
  description text not null,
  reference_url text,
  privacy_consent boolean not null default false check (privacy_consent = true),
  status text not null default 'new' check (status in ('new', 'reviewing', 'responded', 'archived')),
  internal_notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_enquiries_status_created on public.enquiries (status, created_at desc);

create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 6. site_settings
-- ------------------------------------------------------------------------------
create table if not exists public.site_settings (
  id text primary key default 'primary',
  brand_name text not null default 'FRAME / FORM',
  tagline text not null default 'Ideas Deserve Impact.',
  hero_headline text not null default 'WE MAKE IDEAS IMPOSSIBLE TO IGNORE.',
  hero_subcopy text not null default 'Strategy, design, film and digital experiences for brands ready to move culture forward.',
  manifesto_headline text not null default 'GOOD DESIGN GETS ATTENTION. GREAT IDEAS MAKE IT MATTER.',
  studio_headline text not null default 'WE BELIEVE THE DETAILS ARE THE DIFFERENCE.',
  contact_headline text not null default 'HAVE SOMETHING WORTH MAKING?',
  contact_email text not null default 'hello@frameandform.example',
  availability_label text not null default 'ACCEPTING SELECT COMMISSIONS — Q1 / Q2',
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ==============================================================================

alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.project_media enable row level security;
alter table public.services enable row level security;
alter table public.enquiries enable row level security;
alter table public.site_settings enable row level security;

-- admin_users: only admins can read their own or roster rows
create policy "Admins can read admin roster"
  on public.admin_users for select
  using (public.is_studio_admin());

-- projects: public sees only published; admins have full control
create policy "Public can read published projects"
  on public.projects for select
  using (published = true or public.is_studio_admin());

create policy "Admins can insert projects"
  on public.projects for insert
  with check (public.is_studio_admin());

create policy "Admins can update projects"
  on public.projects for update
  using (public.is_studio_admin())
  with check (public.is_studio_admin());

create policy "Admins can delete projects"
  on public.projects for delete
  using (public.is_studio_admin());

-- project_media: public sees media for published projects; admins manage all
create policy "Public can read media of published projects"
  on public.project_media for select
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_media.project_id
        and (p.published = true or public.is_studio_admin())
    )
  );

create policy "Admins can insert project media"
  on public.project_media for insert
  with check (public.is_studio_admin());

create policy "Admins can update project media"
  on public.project_media for update
  using (public.is_studio_admin())
  with check (public.is_studio_admin());

create policy "Admins can delete project media"
  on public.project_media for delete
  using (public.is_studio_admin());

-- services: public reads published; admins manage all
create policy "Public can read published services"
  on public.services for select
  using (published = true or public.is_studio_admin());

create policy "Admins can manage services"
  on public.services for all
  using (public.is_studio_admin())
  with check (public.is_studio_admin());

-- enquiries: public may insert (validated submissions only); only admins read/update/delete
create policy "Public can submit enquiries"
  on public.enquiries for insert
  with check (privacy_consent = true);

create policy "Admins can read enquiries"
  on public.enquiries for select
  using (public.is_studio_admin());

create policy "Admins can update enquiries"
  on public.enquiries for update
  using (public.is_studio_admin())
  with check (public.is_studio_admin());

create policy "Admins can delete enquiries"
  on public.enquiries for delete
  using (public.is_studio_admin());

-- site_settings: public reads; only admins update
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Admins can update site settings"
  on public.site_settings for all
  using (public.is_studio_admin())
  with check (public.is_studio_admin());
