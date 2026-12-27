-- PREPARED ONLY. NOT APPLIED.
-- Adds campaign attribution columns to public.waitlist_signups (project kfldepdiedsbhuvicsjv).
-- Apply only after Adrian approves, with the Supabase apply_migration tool. Never `supabase db push`.
--
-- Reviewed against the live table on 2026-12-27 (read-only):
--   columns: id uuid, email text, source text, created_at timestamptz
--   anon has INSERT on (email, source) only; RLS forced; insert policy waitlist_signups_insert_anon.
-- This migration does NOT grant anon anything on the new columns, so the current website
-- (which inserts only email + source through PostgREST) keeps working unchanged before and after.
-- Only the service role, used by the prepared waitlist-signup Edge Function, writes these columns.

alter table public.waitlist_signups
  add column if not exists utm_source   text,
  add column if not exists utm_medium   text,
  add column if not exists utm_campaign text,
  add column if not exists utm_content  text,
  add column if not exists referrer     text;

alter table public.waitlist_signups
  add constraint waitlist_signups_utm_source_len   check (utm_source   is null or length(utm_source)   between 1 and 200),
  add constraint waitlist_signups_utm_medium_len   check (utm_medium   is null or length(utm_medium)   between 1 and 200),
  add constraint waitlist_signups_utm_campaign_len check (utm_campaign is null or length(utm_campaign) between 1 and 200),
  add constraint waitlist_signups_utm_content_len  check (utm_content  is null or length(utm_content)  between 1 and 200),
  add constraint waitlist_signups_referrer_len     check (referrer     is null or length(referrer)     between 1 and 500);

comment on column public.waitlist_signups.utm_source   is 'utm_source from the landing link, if any. Written only by the waitlist-signup function.';
comment on column public.waitlist_signups.utm_medium   is 'utm_medium from the landing link, if any.';
comment on column public.waitlist_signups.utm_campaign is 'utm_campaign from the landing link, if any.';
comment on column public.waitlist_signups.utm_content  is 'utm_content from the landing link, if any.';
comment on column public.waitlist_signups.referrer     is 'First external referring page of the tab (origin + path), if any. No query string.';

-- No index: the table is small and reports group by these columns with full scans.
-- No Meta identifiers (_fbp, _fbc, IP, user agent) are stored.
