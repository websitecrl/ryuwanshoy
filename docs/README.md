# Ryuwanshoy — Project Documentation

Documentation for the **Ryuwanshoy** webcomic site: a public reader for a Filipino creator's comics and illustrations, plus a private admin dashboard for publishing them.

These docs were written from the code as it exists in the repository (Next.js 16 / React 19 / Supabase / Cloudflare Workers via OpenNext). Where a doc disagrees with the code, **the code wins**; fix the doc in the same change.

## Reading order

| # | Doc | Read it when you want to… |
|---|-----|---------------------------|
| 1 | [Overview](./01-overview.md) | Understand what the product is, its stack, features and vocabulary |
| 2 | [Getting started](./02-getting-started.md) | Set up a machine, fill in environment variables, run the app |
| 3 | [Architecture](./03-architecture.md) | Understand how a request flows, and why the code is shaped the way it is |
| 4 | [Routes & pages](./04-routes-and-pages.md) | Find which file renders a URL and where its data comes from |
| – | [Caching](./caching.md) | Change what is cached, or see what one visit costs in Cloudflare requests |
| – | [Admin UUID policies](./admin-uuid-policies.md) | Change the admin account (23 RLS policies name it) |
| – | [Specs](./specs/) | Read the decisions behind a feature (crash reports, age gate, age limits, flip reader) |
| – | [Reviews](./reviews/) | Read past code review findings |

There is no separate API, database or design system doc. Read the code instead: `src/app/api/`, `supabase/schema.sql` plus `supabase/migrations/`, and `src/app/globals.css`.

## Quick facts

- **Repo:** single Next.js app (`src/`), no monorepo.
- **Package name:** `ryuwanshoy` · **Version:** `0.1.0`
- **Public site:** home, comics, series detail, chapter reader, illustrations ("posts"), bookmarks, install guide, donate, feedback, early access (off).
- **Admin:** `/admin` — Supabase email/password login, single admin identified by `ADMIN_USER_ID`.
- **Data:** Supabase Postgres (tables: `series`, `chapters`, `pages`, `posts`, `hero_slides`, `comments`, `likes`, `early_access`, `feedback`, `settings`).
- **Files:** Cloudflare R2 — a public bucket for images and a private bucket reserved for Early Access pages.
- **Hosting:** Cloudflare Workers through `@opennextjs/cloudflare`.
- **No reader accounts** — bookmarks, progress, age, theme and comment ownership all live in the reader's browser (`localStorage`).

## Conventions used in these docs

- File paths are relative to the repository root, e.g. `src/lib/r2.ts`.
- `*` after a field name means *required*.
- "Admin" means the request passes `requireAdmin()` (`src/lib/require-admin.ts`).
- Nothing in these docs contains secrets. Environment variables are listed by **name only**.
- Statements about behaviour describe what the code does today; anything inferred rather than verified is labelled as such.

## Maintaining these docs

Update the relevant file in the same change as the code. The parts most likely to drift:

| If you change… | Update… |
|----------------|---------|
| A page or route | [04 – Routes & pages](./04-routes-and-pages.md), and the route list in the root `README.md` |
| What is cached, a new `<Link>` in the navbar, or a new icon/manifest file | [Caching](./caching.md) |
| An environment variable | [02 – Getting started](./02-getting-started.md) and the root `README.md` |
| A binding in `wrangler.jsonc` | [03 – Architecture](./03-architecture.md) and [Caching](./caching.md) |
| An RLS policy that names the admin | [Admin UUID policies](./admin-uuid-policies.md) |
