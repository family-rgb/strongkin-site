// PREPARED ONLY. NOT DEPLOYED.
// waitlist-signup: records campaign attribution for a waitlist signup and, only with Meta consent,
// sends a server-side Lead event to the Meta Conversions API (Pixel 3028795837479599).
//
// The website keeps inserting the signup itself through PostgREST (email + source), exactly as today.
// After Supabase confirms the signup (201) or says the email is already on the list (409), the site
// calls this function with the attribution. That call is fire-and-forget and never affects the signup.
// This function never inserts a signup, so it cannot create duplicates or bypass the honeypot.
//
// Deploy later, only after approval, AFTER docs/supabase/20261227_waitlist_utm_columns.sql is applied:
//   supabase functions deploy waitlist-signup --no-verify-jwt
// Secrets: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
//   META_CAPI_ACCESS_TOKEN  (optional) Conversions API token from Meta Events Manager.
//   META_TEST_EVENT_CODE    (optional) only while testing in Events Manager > Test events.
// If META_CAPI_ACCESS_TOKEN is not set, attribution is still saved and Meta is simply skipped.

const PIXEL_ID = "3028795837479599";
const GRAPH_VERSION = "v21.0";
const ALLOWED_ORIGINS = new Set([
  "https://www.strongkin.com",
  "https://strongkin.com",
]);
const SOURCES = new Set(["homepage-hero", "homepage-cta"]);
const EMAIL = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/;
const EVENT_ID = /^[A-Za-z0-9\-]{8,80}$/;

function cors(origin: string | null): Record<string, string> {
  const allow = origin && (ALLOWED_ORIGINS.has(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
    ? origin
    : "https://www.strongkin.com";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(origin), "Content-Type": "application/json" },
  });
}

function text(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/[\u0000-\u001f\u007f]/g, "");
  return s ? s.slice(0, max) : null;
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function clientIp(req: Request): string | null {
  const cf = req.headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const xff = req.headers.get("x-forwarded-for");
  return xff ? xff.split(",")[0].trim() : null;
}

function safeSourceUrl(v: unknown): string {
  const s = text(v, 1000);
  try {
    if (s) {
      const u = new URL(s);
      if (ALLOWED_ORIGINS.has(u.origin)) return u.origin + u.pathname;
    }
  } catch (_) { /* fall through */ }
  return "https://www.strongkin.com/";
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, origin);
  if (origin && !ALLOWED_ORIGINS.has(origin) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return json({ error: "forbidden_origin" }, 403, origin);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch (_) {
    return json({ error: "invalid_json" }, 400, origin);
  }

  const email = (text(body.email, 254) ?? "").toLowerCase();
  const source = text(body.source, 40);
  if (!EMAIL.test(email)) return json({ error: "invalid_email" }, 400, origin);
  if (source && !SOURCES.has(source)) return json({ error: "invalid_source" }, 400, origin);

  const attrib = {
    utm_source: text(body.utm_source, 200),
    utm_medium: text(body.utm_medium, 200),
    utm_campaign: text(body.utm_campaign, 200),
    utm_content: text(body.utm_content, 200),
    referrer: text(body.referrer, 500),
  };

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "not_configured" }, 500, origin);
  const rest = `${supabaseUrl}/rest/v1/waitlist_signups`;
  const svc = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };

  // Find the existing signup. The site only calls this after the row exists.
  let row: { id: string; created_at: string; utm_source: string | null; utm_medium: string | null; utm_campaign: string | null; utm_content: string | null; referrer: string | null } | null = null;
  try {
    const q = `${rest}?select=id,created_at,utm_source,utm_medium,utm_campaign,utm_content,referrer&email=eq.${encodeURIComponent(email)}&limit=1`;
    const res = await fetch(q, { headers: svc });
    if (!res.ok) return json({ error: "lookup_failed" }, 502, origin);
    const rows = await res.json();
    row = Array.isArray(rows) && rows.length ? rows[0] : null;
  } catch (_) {
    return json({ error: "lookup_failed" }, 502, origin);
  }
  if (!row) return json({ ok: true, found: false }, 200, origin);

  // First-touch: only fill attribution fields that are still empty.
  const patch: Record<string, string> = {};
  for (const k of Object.keys(attrib) as (keyof typeof attrib)[]) {
    const v = attrib[k];
    if (v && !row[k]) patch[k] = v;
  }
  let attributionSaved = false;
  if (Object.keys(patch).length) {
    try {
      const res = await fetch(`${rest}?id=eq.${encodeURIComponent(row.id)}`, {
        method: "PATCH",
        headers: { ...svc, Prefer: "return=minimal" },
        body: JSON.stringify(patch),
      });
      attributionSaved = res.ok;
    } catch (_) { /* never fail the caller over attribution */ }
  }

  // Meta Conversions API. Only for a NEW signup, only with consent, only if the token exists.
  let capi: "sent" | "skipped" | "failed" = "skipped";
  const token = Deno.env.get("META_CAPI_ACCESS_TOKEN");
  const consent = body.meta_consent === true;
  const isNew = body.is_new === true;
  const eventId = typeof body.event_id === "string" && EVENT_ID.test(body.event_id) ? body.event_id : null;
  const ageMs = Date.now() - Date.parse(row.created_at);
  const recent = Number.isFinite(ageMs) && ageMs >= 0 && ageMs < 10 * 60 * 1000;
  if (token && consent && isNew && eventId && recent) {
    try {
      const userData: Record<string, unknown> = {
        em: [await sha256Hex(email)],
      };
      const ip = clientIp(req);
      const ua = req.headers.get("user-agent");
      if (ip) userData.client_ip_address = ip;
      if (ua) userData.client_user_agent = ua.slice(0, 500);
      const fbp = text(body.fbp, 200);
      const fbc = text(body.fbc, 600);
      if (fbp) userData.fbp = fbp;
      if (fbc) userData.fbc = fbc;
      const payload: Record<string, unknown> = {
        data: [{
          event_name: "Lead",
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId,
          event_source_url: safeSourceUrl(body.event_source_url),
          action_source: "website",
          user_data: userData,
        }],
      };
      const testCode = Deno.env.get("META_TEST_EVENT_CODE");
      if (testCode) payload.test_event_code = testCode;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctrl.signal },
      );
      clearTimeout(timer);
      capi = res.ok ? "sent" : "failed";
    } catch (_) {
      capi = "failed";
    }
  }

  return json({ ok: true, found: true, attribution_saved: attributionSaved, capi }, 200, origin);
});
