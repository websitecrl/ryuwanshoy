# 4. Routes & pages

All routes use the Next.js App Router under `src/app/`. Dynamic params are `Promise`s in Next 16 (`const { slug } = await params`).

## Public routes

| URL | File | Rendering | Data source | Notes |
|-----|------|-----------|-------------|-------|
| `/` | `app/(home)/page.tsx` → `(components)/HomeClient.tsx` | Per request, data cached | Hero slides, latest 6 published chapters (of published series), latest 4 posts, settings | Age-filtered; see below |
| `/comics` | `app/comics/page.tsx` → `components/reader/SeriesGrid.tsx` | Per request, data cached | Published series, chapter counts, total page count | Filters, sort, search, age filter |
| `/comics/[slug]` | `app/comics/[slug]/page.tsx` | dynamic | Series + published chapters with `pages(count)` | `notFound()` if unpublished |
| `/comics/[slug]/[chapter]` | `app/comics/[slug]/[chapter]/page.tsx` → `ReaderShell` | dynamic | Series, chapter, pages, prev/next, chapter list | No Navbar/Footer |
| `/posts` | `app/posts/page.tsx` → `(components)/PostsClient.tsx` | Per request, data cached | `posts`, optional `?type=` filter | Opens `PostModal` |
| `/bookmarks` | `app/bookmarks/page.tsx` → `BookmarksGrid` | dynamic | Published series + chapter counts | Filters by ids from `localStorage` |
| `/install` | `app/install/page.tsx` → `InstallGuide` | ISR 60 s | none | How to add the site to an Android or iPhone home screen. Picks the platform from the browser; linked from the navbar and footer |
| `/donate` | `app/donate/page.tsx` → `DonateClient` | ISR 60 s | Donation settings (cached) | Ko-fi and Patreon cards, FAQ, empty state |
| `/feedback` | `app/feedback/page.tsx` | ISR 60 s | none (form posts to `POST /api/feedback`) | Bug / Idea / Other + required "Where did it happen?" (Web, Phone, or both). No email collected; linked from the footer with `?from=<path>`. `noindex` |
| `/early-access` | `app/early-access/page.tsx` → `EarlyAccessClient` | ISR | `POST /api/early-access` | 404 unless the flag is `"true"` at build time |
| `/sitemap.xml` | `app/sitemap.ts` | ISR 1 h | Series + chapters | Static pages + every published series and chapter |
| `/robots.txt` | `app/robots.ts` | static | — | Allows `/`, disallows `/admin`, `/api/`; links the sitemap |
| `/manifest.webmanifest` | `public/manifest.webmanifest` | static asset | — | App name, colors and icons for "Add to Home Screen". Kept in `public/` so it costs no Worker request, see [Caching](./caching.md#what-one-visit-costs) |
| `/apple-icon.png` | `app/apple-icon.png` | static | — | iPhone home screen icon |

### `/` Home

Server work in `page.tsx`, in parallel (`Promise.all`): `getHeroSlides`, `getLatestChapters`, `getRecentPosts`, `getSettings`. `generateMetadata` reads `site_title`, `site_description`, `logo_url` from settings (fallbacks: *Ryuwanshoy*, *A Filipino webcomic by Ryu*, `/og-default.png`).

`HomeClient` composes: `HeroBanner`, `ContinueReading` (from `localStorage.continueReading`), two `PreviewShelf` blocks (latest releases, illustrations), then the creator section with the support button. It reads `ryu-age` and drops slides/chapters whose series `min_age` (default 13 when null) exceeds the reader's age.

`HeroBanner` shows the newest chapter the reader's age allows as a clickable book, then the admin's hero slides. It advances every 6.5 s and stops on hover, keyboard focus, the pause button or reduced motion. "Newest" is by `published_at`, then `created_at`; chapters with no publish date come last.

### `/comics/[slug]` Series detail

Composition: `SeriesHeader` (cover, status/genre badges, START READING or `CONTINUE — CH. n`, RESTART, BOOKMARK, SHARE, optional SUBSCRIBE when EA is enabled) → `ChapterList` (Chapters/About tabs, sort asc/desc, per-row state `unread | reading | read`, `ContinueReadingBar` above the tabs) → `SeriesComments` (series-level comments).

Only chapters with `is_published = true` are passed to the client; drafts are filtered server-side. `generateMetadata` produces Open Graph/Twitter cards (cover as image, else `/og-default.png`).

### `/comics/[slug]/[chapter]` Reader

`chapter` must be a plain number; `1abc` and `01` → 404. The chapter must be `is_published = true` **and** `is_draft = false`. Pages are read with the public client (cached), ordered by `page_number`. Also fetched: previous/next published chapter and the full chapter list for the picker. A chapter with zero pages renders "This chapter has no pages yet."

### Layout chrome per route

`ConditionalLayout` (client) uses `usePathname()`:

| Pathname | Navbar | Footer |
|----------|:------:|:------:|
| `/admin…` | no | no |
| `/comics/<slug>/<chapter>` (regex `^/comics/[^/]+/[^/]+`) | no | no |
| everything else | yes | yes |

Navbar links: **Home**, **Comics**, **Illustrations** (`/posts`), **Install** (`/install`), a **theme toggle**, and a **Support** button (`/donate`). Below 1080 px the links move into a menu. Footer links: Home, Comics, Illustrations, Install, Support (hidden on phones), **Feedback** (always shown, links to `/feedback?from=<current path>`), plus social icons (a platform appears only if its URL is set in settings). Crashes show `error.tsx` (inside the layout) or `global-error.tsx` (root layout crashed), both with a reader-triggered "Send a crash report" box.

## Admin routes

All under `src/app/admin/`. `admin/layout.tsx` calls `auth.getUser()`; with no user it renders only `{children}` (the login page, no sidebar), otherwise the sidebar shell.

| URL | File | Type | Purpose | APIs used |
|-----|------|------|---------|-----------|
| `/admin` | `admin/page.tsx` | client | Login (email + password). Redirects to dashboard when already signed in. | Supabase Auth |
| `/admin/reset-password` | `admin/reset-password/page.tsx` | client | Two modes: *request* (send email) and *update* (after recovery link, set new password) | Supabase Auth |
| `/admin/dashboard` | `admin/dashboard/page.tsx` | server | Published series preview (6), draft chapters (5), draft series (5), `HeroBannerManager`, `DashboardQuickCreate`, `NotificationBell` | session client; hero-slides APIs |
| `/admin/series` | `admin/series/page.tsx` | client | Series cards with filter pills, delete dialog | `/api/series`, `/api/series/[id]` |
| `/admin/series/new` | `admin/series/new/page.tsx` | client | 3-step wizard (details → pages → review) | `/api/series`, `/api/chapters`, `/api/pages`, `/api/series/[id]`, `/api/chapters/[id]` |
| `/admin/series/[id]` | `admin/series/[id]/page.tsx` | client | Edit series (title, slug, description, genre, status, min age, cover) | `/api/series/[id]` |
| `/admin/chapters` | `admin/chapters/page.tsx` | client | Table of **published** chapters; delete | `/api/chapters/all`, `/api/chapters/[id]` |
| `/admin/chapters/new` | `admin/chapters/new/page.tsx` | client | Pick series, chapter #, title, drag-sortable page uploads, save as draft or publish | `/api/series`, `/api/series/[id]`, `/api/chapters`, `/api/pages` |
| `/admin/chapters/[id]` | `admin/chapters/[id]/page.tsx` | client | Edit metadata, EA toggle (only if flag on), publish checklist, `PageUploader`, delete | `/api/chapters/[id]`, `/api/pages…` |
| `/admin/posts` | `admin/posts/page.tsx` | client | Illustration list; delete | `/api/posts`, `/api/posts/[id]` |
| `/admin/posts/new` | `admin/posts/new/page.tsx` | client | Create illustration (image ≤1600 px, original format kept) | `/api/posts` |
| `/admin/posts/[id]` | `admin/posts/[id]/page.tsx` | client | Edit/replace image/delete | `/api/posts/[id]` |
| `/admin/drafts` | `admin/drafts/page.tsx` | server | Draft series and draft chapters with completeness checklists; bulk and per-row delete | session client; `/api/drafts` |
| `/admin/feedback` | `admin/feedback/page.tsx` | client | Reader feedback + crash reports inbox: 50 per page + "Load older", All/Unread filter, mark read/unread, "Mark shown as read" (only loaded reports), delete (inline confirm). Page paths link only when same-site. Unread count also on the notification bell | `/api/feedback`, `/api/feedback/[id]` |
| `/admin/early-access` | `admin/early-access/page.tsx` | client | Signup list, delete, **Export CSV** (`early-access-emails.csv`). Sidebar link only shown when the flag is on. | `/api/early-access` |
| `/admin/settings` | `admin/settings/page.tsx` | client | Sections: *The basics*, *Reader support*, *Where to find you*, *Reward your supporters* (EA only), *Admin account* | `/api/settings`, `/api/upload-logo`, Supabase Auth |
| `/admin/help` | `admin/help/page.tsx` | server (static) | Help center: what each Settings field does | none |

The sidebar (`components/admin/Sidebar.tsx`) lists **Dashboard, Series, Chapters, Illustration, Drafts, Feedback, Settings**, an **Early Access** entry (flag-dependent), a draft-count badge (`/api/drafts`), the R2 storage meter (`/api/r2-storage`), the site logo/title (`/api/settings`, refreshed by a window `settings-updated` event) and a sign-out button.

## Middleware rules (`src/middleware.ts`)

Matcher: `/admin`, `/admin/:path*`, `/api/early-access`, `/api/early-access/:path*`, `/api/settings`.

| Condition | Result |
|-----------|--------|
| Admin API (`/api/early-access*` with method ≠ `POST`, or `/api/settings` `PATCH`) and no user | `401 {"error":"Unauthorized"}` |
| `/admin/*` (except `/admin` and `/admin/reset-password*`) and no user | redirect → `/admin` |
| `/admin` and a user exists | redirect → `/admin/dashboard` |
| otherwise | continue (session cookies refreshed) |

Middleware only proves "some user is signed in". The stricter "is *the* admin" check is `requireAdmin()` in each handler (`src/lib/require-admin.ts`).

> Next.js 16 logs *"The 'middleware' file convention is deprecated. Please use 'proxy' instead."* The file still works. Check that OpenNext supports `proxy` before renaming it.

## Adding a new page — checklist

1. Create `src/app/<route>/page.tsx` (server component by default).
2. Decide rendering: `export const revalidate = N` for ISR, `dynamic = 'force-dynamic'` for per-request data.
3. Public data → `createPublicClient()` inside `cachedPublicQuery` (needs an anon-readable RLS policy), see [Caching](./caching.md).
4. Add `generateMetadata` for anything indexable; add the URL to `sitemap.ts` if it should be crawled.
5. If it needs the Navbar/Footer suppressed, extend the regex in `ConditionalLayout`.
6. Colours only from `--ryu-*` tokens (`src/app/globals.css`).
7. Adding it to the navbar or footer? Every visible link is prefetched, which costs Worker requests on every page. Use `prefetch={false}` for pages few readers open.
