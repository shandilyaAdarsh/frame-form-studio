# FRAME / FORM — Creative Production & Digital Experience Studio

**Tagline:** Ideas Deserve Impact.

Built with Next.js App Router, React, TypeScript (strict mode), Tailwind CSS v4, GSAP, Motion, Zod, and Supabase (with a transparent local server persistence fallback when Supabase environment variables are absent).

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Routes

- `/` — Cinematic opening hero, Creative Statement manifesto, experimental Selected Work gallery, interactive Services experience, Creative Process timeline, **The Creative Canvas** interactive artwork, Studio philosophy, and Project Enquiry form.
- `/work` — Filterable archive of conceptual case studies.
- `/work/[slug]` — Dynamic case study pages with all 8 editorial sections and next-project navigation.
- `/services` — Expanded discipline overview, deliverables, and process timeline.
- `/studio` — Studio approach, creative principles, and visual craft (no fabricated team profiles or physical location claims).
- `/contact` — Dedicated project enquiry form with client + server Zod validation, honeypot & timing spam protection, IP rate limiting, and durable persistence.
- `/admin` — Authenticated CMS console for managing projects, project media, services, enquiries, and site settings.

## Supabase Setup (Production)

1. Provision a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor (creates `admin_users`, `projects`, `project_media`, `services`, `enquiries`, `site_settings`, triggers, indexes, and Row Level Security policies).
3. Run [`supabase/seed.sql`](supabase/seed.sql) to populate the conceptual case studies and services.
4. Create a Supabase Auth user, then insert their `auth.users.id` into `public.admin_users`.
5. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`

## Local Fallback Persistence Mode

When Supabase credentials are not supplied, the app persists projects, media, services, enquiries, and site settings atomically to `.data/store.json` (gitignored) on the server.
- To enable `/admin` sign-in in local mode, set `ADMIN_PASSWORD` (minimum 6 characters), `ADMIN_EMAIL`, and `ADMIN_SESSION_SECRET` in `.env.local`.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` or `ADMIN_PASSWORD` to client code.

## Conceptual Work Notice

All seeded portfolio studies (`MONOLITH AUDIO`, `SOLSTICE RUN`, `KINETIK LABS`, `VERVE ARCHITECTURE`, `NOCTURNE PRESS`) are original **conceptual explorations** explicitly flagged `is_conceptual: true`. No real clients, awards, testimonials, or campaign outcomes are claimed.
