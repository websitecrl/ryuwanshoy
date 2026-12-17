# 1. Overview

## What it is

Ryuwanshoy is a comic / manhwa publishing site for a single Filipino creator. It has two halves:

- **Public reader** — anyone can browse series, read chapters (free, no ads, no paywall), look at illustrations, comment anonymously, and bookmark things. There are no reader accounts.
- **Admin dashboard** — one authenticated admin creates series and chapters, uploads and reorders pages, publishes illustrations, curates the homepage hero banner, reads notifications and edits site settings.

## Feature summary

### Reader side

| Feature | Notes |
|---------|-------|
| Series catalogue | `/comics` with status/genre filters, sort, search and age filtering |
| Series detail | Cover, badges, START READING / CONTINUE / BOOKMARK / SHARE, chapter list with read-state, comments |
| Chapter reader | Two modes — **scroll** (vertical) and **flip** (page-turn book) — with chapter picker, prev/next, hideable UI |
| Reading progress | Remembered per series in the browser; "Continue reading" on the home page and series page |
| Illustrations ("posts") | Sketch / drawing / meme / other; modal with likes and threaded comments |
| Bookmarks | Series bookmarks stored locally, listed at `/bookmarks` |
| Age gate | Self-reported 13 / 16–17 / 18 selection; listings are filtered by each series' `min_age` |
| Dark mode | Site-wide toggle, remembered, no flash on load |
| Fresh content | Every admin save clears the page cache, so the next page load shows it. No realtime on public pages |
| Install guide | `/install` shows how to add the site to an Android or iPhone home screen; `public/manifest.webmanifest` supplies the name, icons and colors. No service worker, so no offline reading |
| Donate | `/donate` with Ko-fi and Patreon links from settings, plus an FAQ |
| Early Access signup | `/early-access` — reCAPTCHA-protected email list. **Currently disabled by flag** (the page returns 404). |
| SEO | Per-page metadata, Open Graph/Twitter cards, `sitemap.xml`, `robots.txt` |

### Admin side

| Feature | Notes |
|---------|-------|
| Login / password reset | Supabase Auth email + password, recovery-link flow |
| Dashboard | Published series preview, draft list, hero banner manager, quick-create, notification bell |
| Series wizard | 3-step create flow: details → first chapter pages → review/publish |
| Chapter management | Create, edit, publish, delete; drag-to-reorder page uploader; two-page spread flag |
| Drafts | Everything unpublished, with completeness checklists |
| Illustrations | Create/edit/delete posts with type and image |
| Hero banners | Up to 5 homepage slides, ordering and visibility |
| Early Access list | View, delete and CSV-export signups |
| Settings | Site info, donation links, social links, admin email/password |
| Notifications | New comments and likes, unread badge, realtime |
| Storage meter | R2 usage against a 10 GB cap |

## Technology stack (as actually installed)

| Layer | Tool | Notes |
|-------|------|-------|
| Framework | **Next.js 16.4** (App Router, Turbopack in dev, webpack for the production build) | `package.json` `build` = `next build --webpack` |
| UI runtime | **React 19.2** | |
| Language | **TypeScript 5**, `strict` + `noUncheckedIndexedAccess` | Path alias `@/*` → `src/*` |
| Styling | **Tailwind CSS 4** + CSS custom properties (`--ryu-*`) | Tokens in `src/app/globals.css` |
| Components | shadcn-style primitives on **`@base-ui/react`** | `components.json` style `base-nova`; icons via `lucide-react` |
| Font | **Fredoka** (Google font via `next/font`) | One font for everything |
| Drag & drop | `@dnd-kit/*` | Page reordering |
| Page-turn | Own code (`src/components/reader/flip/`, spec 0004) | Flip reader |
| Toasts | `sonner` | |
| Database & Auth | **Supabase** (`@supabase/ssr`, `@supabase/supabase-js`) | Postgres + Auth + Realtime |
| File storage | **Cloudflare R2** via `aws4fetch` | S3-compatible, SigV4-signed `fetch` |
| Hosting | **Cloudflare Workers** via `@opennextjs/cloudflare` + `wrangler` | Steps in the root `README.md` → Deploy |
| Monitoring | Cloudflare Workers Logs + Traces | Server side only; see [Architecture → Monitoring](./03-architecture.md#monitoring) |
| Bot protection | Google reCAPTCHA v2 (`react-google-recaptcha`) | Early Access form only |
| Email list | Mailchimp REST (optional) | Fire-and-forget sync on signup |
| Lint/format | ESLint 9 (`eslint-config-next`), Prettier 3 | |

## High-level architecture

```mermaid
flowchart LR
    subgraph Browser
      R[Reader UI<br/>localStorage state]
      A[Admin UI]
    end

    subgraph "Cloudflare Worker (OpenNext)"
      MW[middleware.ts<br/>session refresh + admin gate]
      P[Server components<br/>pages & layouts]
      API[Route handlers<br/>/api/*]
    end

    subgraph Supabase
      DB[(Postgres)]
      AU[Auth]
      RT[Realtime]
    end

    subgraph "Cloudflare R2"
      PUB[(Public bucket<br/>covers, pages, posts, banners, logo)]
      EA[(Private EA bucket<br/>presigned URLs only)]
    end

    R -->|HTML / RSC| MW --> P
    R -->|fetch| API
    A -->|fetch| API
    A -->|sign in| AU
    P -->|public client, RLS, cached| DB
    P -->|session client, admin + bookmarks| DB
    API -->|service-role client| DB
    API -->|aws4fetch PUT/DELETE/LIST| PUB
    API -->|presign| EA
    A -->|WebSocket| RT
    R -->|img src| PUB
```

## Repository layout

```
.
├── docs/                    ← you are here
├── public/                  Static files: manifest.webmanifest, app-192.png, app-512.png, og-default.png, pipilabu.png, login.png
├── src/
│   ├── middleware.ts        Session refresh + /admin and admin-API gate
│   ├── app/                 Routes (App Router)
│   │   ├── layout.tsx       Root layout: font, theme init script, AgeGate, Navbar/Footer
│   │   ├── globals.css      Design tokens + Tailwind 4 setup
│   │   ├── (home)/          Home page and its loading skeleton
│   │   ├── (components)/    Client halves of Home and Posts pages
│   │   ├── comics/          Catalogue, series detail, chapter reader
│   │   ├── posts/ bookmarks/ install/ donate/ feedback/ early-access/
│   │   ├── admin/           Dashboard and all admin pages
│   │   ├── api/             Route handlers (see API reference)
│   │   └── apple-icon.png robots.ts sitemap.ts error.tsx global-error.tsx not-found.tsx
│   ├── components/
│   │   ├── ui/              shadcn-style primitives
│   │   ├── shared/          Navbar, Footer, AgeGate, SiteLogo, Wordmark, MovingBackdrop, SeriesHeader…
│   │   ├── reader/          HeroBanner, PreviewShelf, SeriesGrid, ReaderShell, ScrollReader, FlipReader, PostModal…
│   │   └── admin/           Sidebar, Dashboard*, HeroBannerManager, NotificationBell, DeleteButton
│   ├── hooks/               useRyuTheme, useSavedAge, useReducedMotion, useComments
│   ├── lib/                 supabase clients, cache, r2, require-admin, rate-limit-cf, theme, image helpers…
│   └── types/               database.ts (generated), reader.ts
├── supabase/                schema.sql + migrations (applied migrations are never edited)
├── next.config.ts           Headers/CSP, images
├── open-next.config.ts      OpenNext (Cloudflare) config
├── wrangler.jsonc           Worker name, bindings, observability
└── CLAUDE.md / claude.md    "Do not edit" list for Claude Code
```

## Glossary

| Term | Meaning |
|------|---------|
| **Series** | A comic title (`series` table). Has slug, cover, genre, status, `min_age`, `is_published`. |
| **Chapter** | A numbered installment of a series (`chapters`). Unique `chapter_number` per series. |
| **Page** | One image in a chapter (`pages`), ordered by `page_number`. |
| **Spread** | A landscape page meant to be read as two facing pages (`pages.is_spread`). |
| **Post / Illustration** | A standalone image outside the chapter structure (`posts`). Types: sketch, drawing, meme, other. In the admin UI they are called *Illustrations*. |
| **Hero slide** | A homepage carousel banner (`hero_slides`), max 5, optionally linked to a series and chapter. |
| **Draft** | Unpublished content. For series: `is_published = false`. For chapters: `is_published = false` and/or `is_draft = true` (rule in `src/lib/drafts.ts`). |
| **Early Access (EA)** | A planned feature: chapters gated behind a private R2 bucket and an entitlement check. The rule for *who* gets access is not decided; the feature is disabled. |
| **Age gate** | A self-reported age band stored as `ryu-age`; series with a higher `min_age` are hidden from listings. |
| **`--ryu-*` tokens** | The project's CSS custom properties. All colours must come from them. |
| **`edit_token`** | Random secret returned once when an anonymous comment is posted; lets that browser edit/delete it later. |
| **`like_token`** | Random per-browser id used to make likes toggle-able without accounts. |
| **Service-role client** | Supabase client using `SUPABASE_SERVICE_ROLE_KEY`; bypasses RLS; server-only. |
