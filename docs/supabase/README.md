# Prepared Supabase changes for waitlist attribution + Meta Conversions API

Status: **prepared only**. Nothing here has been applied or deployed. Live database and Edge Functions are unchanged.

## What exists today (read-only check, 2026-12-27)

- The website inserts signups directly with PostgREST: `POST /rest/v1/waitlist_signups` with `{ email, source }`.
- `public.waitlist_signups` columns: `id`, `email`, `source`, `created_at`.
- `anon` may INSERT only `email` and `source`. There is no waitlist Edge Function.

## Why the website does not send the new fields yet

If the browser sent `utm_source` etc. straight to PostgREST before this migration, PostgREST would reject the unknown column and the signup would fail. Even after the migration, `anon` has no INSERT grant on the new columns. So the site keeps the current insert unchanged, and attribution goes through this function with the service role.

In `assets/site.js`, `ATTRIBUTION_FN` is `null`. The browser already remembers UTM values and the referrer for the tab, but sends nothing extra until that constant is set to the deployed function URL.

## Rollout order (each step needs Adrian's approval)

1. Apply `20261227_waitlist_utm_columns.sql` with the Supabase `apply_migration` tool. Never `supabase db push`.
2. Deploy `functions/waitlist-signup` with `verify_jwt` off (`--no-verify-jwt`), because the browser calls it with the public anon key and the function does its own checks.
3. Optional: add the secret `META_CAPI_ACCESS_TOKEN` (Events Manager > pixel 3028795837479599 > Settings > Conversions API > Generate access token). Until it is set, attribution is saved and Meta is skipped.
4. Set `ATTRIBUTION_FN` in `assets/site.js` to `https://kfldepdiedsbhuvicsjv.supabase.co/functions/v1/waitlist-signup`, then merge that site change.

## Behavior

- The function never inserts a signup. It finds the row by email and fills only attribution fields that are still empty (first touch).
- Meta Lead is sent only when all are true: `meta_consent === true`, `is_new === true`, a valid `event_id`, the row was created in the last 10 minutes, and the token is set.
- The email is normalized (trim + lowercase) and SHA-256 hashed. `event_id` matches the browser pixel's `eventID`, so Meta deduplicates the two.
- `_fbp` / `_fbc` are sent by the browser only when consent is granted.
- Meta errors never change the response in a way the site depends on; the site ignores the response.

## Standardized links

Bio links:

- Instagram: https://www.strongkin.com/?utm_source=instagram&utm_medium=social&utm_campaign=bio
- TikTok: https://www.strongkin.com/?utm_source=tiktok&utm_medium=social&utm_campaign=bio
- Facebook: https://www.strongkin.com/?utm_source=facebook&utm_medium=social&utm_campaign=bio
- YouTube: https://www.strongkin.com/?utm_source=youtube&utm_medium=social&utm_campaign=bio

Campaign template (replace CAMPAIGN and CONTENT with short lowercase names, e.g. `jan_leads` and `mothers_story`):

- https://www.strongkin.com/?utm_source=instagram&utm_medium=social&utm_campaign=CAMPAIGN&utm_content=CONTENT
- https://www.strongkin.com/?utm_source=tiktok&utm_medium=social&utm_campaign=CAMPAIGN&utm_content=CONTENT
- Paid Meta ads: https://www.strongkin.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=CAMPAIGN&utm_content=CONTENT
- https://www.strongkin.com/?utm_source=youtube&utm_medium=social&utm_campaign=CAMPAIGN&utm_content=CONTENT
