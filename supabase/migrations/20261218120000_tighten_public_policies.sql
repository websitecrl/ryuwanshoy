-- Remove allow-all policies left from the early schema; RLS now matches the grants.
--
-- Checked against the live DB on 2026-12-18:
--   - comments/likes had "Public can read" (true) and "Public can insert" (true).
--     Only the missing table grants kept anon out; a future GRANT would have
--     exposed comments.edit_token. All writes go through the service role, and
--     the only browser reader is the admin NotificationBell (realtime, as
--     authenticated), so reads become admin only.
--   - early_access granted SELECT to anon (emails); RLS denied it, now the grant
--     is gone too. Signups go through the service role, so the public INSERT
--     policy is dropped.
--   - hero_slides had two anon read policies, both `true`, so a slide pointing at
--     a draft series or chapter was readable through the REST API. Readers now
--     see a slide only when its series/chapter (if any) is readable to them.
--     The admin manager reads through the service role; the admin policy keeps
--     realtime working in the admin session.
--
-- HOW TO APPLY: not `supabase db push` (20261003130000 is still pending on purpose).
--   npx supabase db query --linked -f supabase/migrations/20261218120000_tighten_public_policies.sql
--   npx supabase migration repair --linked --status applied 20261218120000
--
-- Idempotent. No column changes, so src/types/database.ts does not need regenerating.

begin;

-- comments
drop policy if exists "Public can read comments" on public.comments;
drop policy if exists "Public can insert comments" on public.comments;
drop policy if exists "Admin can read comments" on public.comments;
create policy "Admin can read comments" on public.comments
  for select to authenticated
  using ((select auth.uid()) = '190ec053-21ae-42bd-90de-fb0cd7e4f915'::uuid);

-- likes
drop policy if exists "Anyone can read likes" on public.likes;
drop policy if exists "Anyone can insert likes" on public.likes;
drop policy if exists "Admin can read likes" on public.likes;
create policy "Admin can read likes" on public.likes
  for select to authenticated
  using ((select auth.uid()) = '190ec053-21ae-42bd-90de-fb0cd7e4f915'::uuid);

-- early_access
revoke select on public.early_access from anon;
drop policy if exists "Public can sign up for early access" on public.early_access;

-- hero_slides
drop policy if exists "anon can read hero_slides" on public.hero_slides;
drop policy if exists "public read hero_slides" on public.hero_slides;
drop policy if exists "readers can read published hero_slides" on public.hero_slides;
create policy "readers can read published hero_slides" on public.hero_slides
  for select to anon, authenticated
  using (
    (series_id is null or exists (
      select 1 from public.series s
      where s.id = hero_slides.series_id and s.is_published = true
    ))
    and (chapter_id is null or exists (
      select 1 from public.chapters c
      where c.id = hero_slides.chapter_id and c.is_published = true and c.is_draft = false
    ))
  );
drop policy if exists "Admin can read hero_slides" on public.hero_slides;
create policy "Admin can read hero_slides" on public.hero_slides
  for select to authenticated
  using ((select auth.uid()) = '190ec053-21ae-42bd-90de-fb0cd7e4f915'::uuid);

commit;
