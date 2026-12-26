// CSP script-src (CSP_SCRIPT_SRC wrangler var):
//   unset / anything else -> no script-src of either kind (the default). The
//                            enforced header still carries base-uri,
//                            object-src, frame-src, frame-ancestors and
//                            form-action on every response.
//   "enforce"             -> script-src joins the enforced header, by an
//                            explicit per-site decision.
// The default used to be Content-Security-Policy-Report-Only with no report
// endpoint: it enforced nothing, reported nowhere, and every browser logged a
// console error about it on every page, which the QA tester reported as the
// site's defect (Mashup Creator run_0a7bd2d5-2e9-infra-qa, 2026-11-14).
// Enforcing by default is not safe yet: the sites' ad and analytics tags load
// scripts the allowlist cannot foresee, and a blocked script is a broken tool
// or lost revenue that nothing on the page reports.
// The enforce allowlist comes from dist/__shipsite/csp.json (written by the
// postbuild generate-csp-manifest.mjs): per-route sha256 hashes for inline
// scripts plus the sanctioned external script hosts, with 'wasm-unsafe-eval'
// and blob: for the in-browser tools (WebAssembly decoders, blob-URL workers
// and audio worklets). A missing manifest or an unmapped route fails open: no
// script-src is sent for that response, with a console note so the gap is
// observable.
const cspManifestCache = new WeakMap();

function loadCspManifest(env, requestUrl) {
  let cached = cspManifestCache.get(env.ASSETS);
  if (!cached) {
    cached = env.ASSETS.fetch(new URL("/__shipsite/csp.json", requestUrl))
      .then(async (response) => {
        if (!response.ok) throw new Error(`status_${response.status}`);
        const manifest = await response.json();
        if (!manifest || typeof manifest !== "object" || typeof manifest.routes !== "object" || manifest.routes === null) {
          throw new Error("malformed_manifest");
        }
        return manifest;
      })
      .catch((error) => {
        console.warn(`csp-manifest-unavailable: withholding script-src (fail-open): ${error?.message ?? error}`);
        return null;
      });
    cspManifestCache.set(env.ASSETS, cached);
  }
  return cached;
}

// Request pathname -> manifest route key. Must stay behavior-identical to
// routeKeyForDistPath in scripts/generate-csp-manifest.mjs.
export function cspRouteKey(pathname) {
  let path = pathname;
  if (path.endsWith("/index.html")) path = path.slice(0, -"/index.html".length);
  else if (path.endsWith(".html")) path = path.slice(0, -".html".length);
  while (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path === "" ? "/" : path;
}

// huggingface.co answers a model download whose Referer is a *.workers.dev
// page with a 404 and no CORS header, while the same request with no Referer,
// or with a custom-domain or pages.dev Referer, gets its CDN redirect and
// Access-Control-Allow-Origin (measured 2026-11-17). Under
// strict-origin-when-cross-origin every preview's on-device model failed to
// load and the tool fell back silently (Mashup Creator HTDemucs). A page on
// workers.dev (previews, dev Workers, a site with no domain yet) therefore
// sends no Referer off its own origin; a site on its own domain keeps the
// default policy, so ad networks, partners' referral reports and API keys
// restricted by referrer still see where the visitor came from. Must stay
// behavior-identical to referrerPolicyFor in worker.backend.mjs.
export function referrerPolicyFor(requestUrl) {
  let host = "";
  try { host = new URL(requestUrl).hostname.toLowerCase(); } catch { /* unparsable: strictest */ return "same-origin"; }
  return host === "workers.dev" || host.endsWith(".workers.dev") ? "same-origin" : "strict-origin-when-cross-origin";
}

// Search hygiene the asset layer leaves out (claude-seo audit of Beat Maker,
// 2026-11-18). Must stay behavior-identical to the same functions in
// worker.backend.mjs.
// - A visitor or crawler on plain http is sent to https once, permanently.
//   HSTS only works after a first https visit, and http answered 200, so
//   every page also existed at a second, insecure URL. Local hosts
//   (wrangler dev, the local stack) keep http.
export function httpsRedirectFor(requestUrl) {
  let url;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || /^[\d.]+$/.test(host) || host.startsWith("[")) return null;
  url.protocol = "https:";
  return url.toString();
}

// - A page or crawler request is moved with 301. Any other method (a
//   webhook or form POST sent to http) gets 308, because a 301 lets the
//   client resend it as a GET without its body.
export function httpsRedirectStatus(method) {
  return method === "GET" || method === "HEAD" ? 301 : 308;
}

// Keep the existing production Worker alias, not arbitrary workers.dev hosts.
const productionWorkerHost = "shipsite-site-prj-6ac0ee85-e2f-site-727cc60f.ksagold.workers.dev";

export function publicHostRedirect(request, env) {
  if (env.SHIPSITE_ENVIRONMENT !== "production" || !["GET", "HEAD"].includes(request.method)) return null;
  const url = new URL(request.url);
  let site;
  try { site = new URL(env.NEXT_PUBLIC_SITE_URL); } catch { return null; }
  if (site.protocol !== "https:" || site.port || site.pathname !== "/" || url.port || url.protocol !== "https:" ||
      site.search || site.hash || site.username || site.password || !site.hostname.includes(".") ||
      /(?:^|\.)(?:workers\.dev|pages\.dev|shipsite-preview\.dev|localhost)$/.test(site.hostname)) return null;
  const twin = site.hostname.startsWith("www.") ? site.hostname.slice(4) : "www." + site.hostname;
  if ((url.hostname !== twin && url.hostname !== productionWorkerHost) ||
      !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$|^\/(?:robots\.txt|sitemap\.xml)$/i.test(url.pathname) ||
      /\/(?:api|auth|oauth|callback|login|logout|sign-?in|sign-?up|account|billing|checkout|pay|payment|webhook|admin)(?:\/|$)/i.test(url.pathname) ||
      [...url.searchParams.keys()].some(key => /^(?:code|token|state|session_id)$/i.test(key))) return null;
  url.hostname = site.hostname;
  return url.href;
}

async function retainedStyle(request, response, env, ctx) {
  const url = new URL(request.url);
  if (env.SHIPSITE_ENVIRONMENT !== "production" || request.method !== "GET" || url.search ||
      request.headers.has("Authorization") || request.headers.has("Range") ||
      !/^\/(?:_next\/static\/(?:chunks|css)|__shipsite\/static)\/(?:recipe\.)?[a-z0-9_-]{8,}\.css$/i.test(url.pathname)) return response;
  try {
    const cache = globalThis.caches?.default;
    if (!cache) return response;
    if (response.status === 404) {
      const old = await cache.match(url.href);
      if (old?.status === 200 && old.headers.get("X-Shipsite-Style") === "1" && /^text\/css\b/i.test(old.headers.get("Content-Type"))) return old;
    }
    if (ctx?.waitUntil && response.status === 200 && /^text\/css\b/i.test(response.headers.get("Content-Type")) &&
        !response.headers.has("Set-Cookie") && !/private|no-store/i.test(response.headers.get("Cache-Control"))) {
      const copy = new Response(response.clone().body, { headers: {
        "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=2592000, immutable", "X-Shipsite-Style": "1",
      } });
      ctx.waitUntil(cache.put(url.href, copy).catch(() => {}));
    }
  } catch { /* Cache availability never blocks asset delivery. */ }
  return response;
}

// - The asset layer's trailing-slash redirect (/pricing -> /pricing/) is a
//   307, which says "temporary"; the slash URL is the canonical one for
//   good, so the redirect says so (308 keeps the method like 307 does).
export function permanentRedirectStatus(status) {
  return status === 307 ? 308 : status;
}

// - Next's hashed build output (/_next/static/), and the platform files
//   emit-static-assets.mjs names by their hash (/__shipsite/static/), never
//   change under their name, yet they were served max-age=0, so every page
//   view re-checked every script and stylesheet. Hashed files are cached for
//   a year, on a 304 too, since a revalidation answer replaces the cached
//   headers.
export function cacheControlFor(pathname, status) {
  return (status === 200 || status === 304) && (pathname.startsWith("/_next/static/") || pathname.startsWith("/__shipsite/static/")) ? "public, max-age=31536000, immutable" : null;
}

// ---------------------------------------------------------------------------
// The site's own API.
//
//   POST /api/_site/contact — stores a contact message
//                             (D1 table shipsite_contact_messages).
//   POST /api/_site/events  — stores a product event
//                             (D1 table shipsite_events).
//   GET  /api/...           — a small human page. A visitor who opens a
//                             backend address gets a page with a way home,
//                             never raw JSON or a bare error.
//
// Rate limits are per visitor. On a preview the x-shipsite-qa-visit header
// names the visit, so QA's whole suite shares one address without tripping
// the per-address limit; everywhere else it is per connecting address.
// ---------------------------------------------------------------------------

const CONTACT_LIMIT = 20;
const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const EVENTS_LIMIT = 120;
const EVENTS_WINDOW_MS = 60 * 1000;
const rateBuckets = new Map();

function rateBucketKey(request, env) {
  const visit = request.headers.get("x-shipsite-qa-visit");
  if (visit && env.SHIPSITE_ENVIRONMENT !== "production") return `visit:${visit.slice(0, 120)}`;
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  return `ip:${ip}`;
}

function rateLimited(key, limit, windowMs) {
  const now = Date.now();
  const bucket = (rateBuckets.get(key) ?? []).filter((at) => now - at < windowMs);
  if (bucket.length >= limit) {
    rateBuckets.set(key, bucket);
    return true;
  }
  bucket.push(now);
  rateBuckets.set(key, bucket);
  return false;
}

function apiSecurityHeaders(preview) {
  const headers = {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
  };
  if (!preview) headers["X-Frame-Options"] = "DENY";
  return headers;
}

function apiJsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...apiSecurityHeaders(false) },
  });
}

function apiServicePage(requestUrl, preview) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ChinaTips — nothing to open here</title>
<style>
  body { font-family: system-ui, sans-serif; background: #ECF1F2; color: #16232B; margin: 0; min-height: 100vh; display: grid; place-items: center; }
  main { max-width: 32rem; margin: 2rem; padding: 2rem; background: #fff; border-radius: 10px; }
  h1 { font-size: 1.25rem; margin: 0 0 0.75rem; }
  p { margin: 0 0 1rem; line-height: 1.55; }
  a { color: #A82A26; }
</style>
</head>
<body>
<main>
<h1>Nothing to open here</h1>
<p>This address receives posts from ChinaTips pages — the contact form, policy alerts, and tool events. There is nothing for a browser to show.</p>
<p><a href="/">Back to ChinaTips</a></p>
</main>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "referrer-policy": referrerPolicyFor(requestUrl),
      ...apiSecurityHeaders(preview),
    },
  });
}

async function storeContact(request, env) {
  let body;
  try { body = await request.json(); } catch { return apiJsonResponse({ ok: false, error: "invalid_json" }, 400); }
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 200) : "";
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 320) : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  // The message is the one requirement; name and email are optional (a
  // visitor may not want a reply) and stored as given. The caps bound abuse.
  if (!message || message.length > 20000) return apiJsonResponse({ ok: false, error: "invalid_message" }, 400);
  if (!env.DB) return apiJsonResponse({ ok: false, error: "storage_unavailable" }, 503);
  try {
    // The stored shape: id "msg_" + 16 hex, path, payload JSON holding
    // name, email and message, created_at — the shape the owner's inbox
    // reader (and the platform's probe) looks for.
    const id = "msg_" + [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");
    const path = new URL(request.url).pathname;
    await env.DB
      .prepare("INSERT INTO shipsite_contact_messages (id, path, payload) VALUES (?1, ?2, ?3)")
      .bind(id, path, JSON.stringify({ name, email, message }))
      .run();
    return apiJsonResponse({ ok: true }, 200);
  } catch (error) {
    console.error("contact-store-failed:", error?.message ?? error);
    return apiJsonResponse({ ok: false, error: "storage_failed" }, 503);
  }
}

async function storeEvent(request, env) {
  let body;
  try { body = await request.json(); } catch { return apiJsonResponse({ ok: false, error: "invalid_json" }, 400); }
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";
  if (!name) return apiJsonResponse({ ok: false, error: "invalid_event" }, 400);
  const path = typeof body?.path === "string" ? body.path.slice(0, 300) : "";
  const rawProps = body?.props;
  const props = rawProps && typeof rawProps === "object" && !Array.isArray(rawProps) ? rawProps : {};
  if (!env.DB) return apiJsonResponse({ ok: false, error: "storage_unavailable" }, 503);
  try {
    await env.DB
      .prepare("INSERT INTO shipsite_events (name, path, props) VALUES (?1, ?2, ?3)")
      .bind(name, path, JSON.stringify(props))
      .run();
    return apiJsonResponse({ ok: true }, 200);
  } catch (error) {
    console.error("event-store-failed:", error?.message ?? error);
    return apiJsonResponse({ ok: false, error: "storage_failed" }, 503);
  }
}

async function storePolicyAlert(request, env) {
  let body;
  try { body = await request.json(); } catch { return apiJsonResponse({ ok: false, error: "invalid_json" }, 400); }
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 320) : "";
  const passportCountry = typeof body?.passport_country === "string" ? body.passport_country.trim().toLowerCase().slice(0, 80) : "";
  const travelMonth = typeof body?.travel_month === "string" ? body.travel_month.trim().slice(0, 20) : "";
  if (!email || !email.includes("@") || !passportCountry) {
    return apiJsonResponse({ ok: false, error: "invalid_alert_input" }, 400);
  }
  if (!env.DB) return apiJsonResponse({ ok: false, error: "storage_unavailable" }, 503);
  try {
    const id = "alt_" + [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");
    await env.DB
      .prepare("INSERT INTO shipsite_policy_alerts (id, email, passport_country, travel_month) VALUES (?1, ?2, ?3, ?4)")
      .bind(id, email, passportCountry, travelMonth)
      .run();
    return apiJsonResponse({ ok: true }, 200);
  } catch (error) {
    console.error("policy-alert-store-failed:", error?.message ?? error);
    return apiJsonResponse({ ok: false, error: "storage_failed" }, 503);
  }
}

async function handleApiRequest(request, env, url) {
  const path = url.pathname.replace(/\/+$/, "") || "/api";
  const preview = env.SHIPSITE_ENVIRONMENT === "preview";
  if (path === "/api/_site/policy-alert" && request.method === "POST") {
    if (rateLimited(`alert:${rateBucketKey(request, env)}`, CONTACT_LIMIT, CONTACT_WINDOW_MS)) {
      return apiJsonResponse({ ok: false, error: "rate_limited" }, 429);
    }
    return storePolicyAlert(request, env);
  }
  if (path === "/api/_site/contact" && request.method === "POST") {
    if (rateLimited(`contact:${rateBucketKey(request, env)}`, CONTACT_LIMIT, CONTACT_WINDOW_MS)) {
      return apiJsonResponse({ ok: false, error: "rate_limited" }, 429);
    }
    return storeContact(request, env);
  }
  if (path === "/api/_site/events" && request.method === "POST") {
    if (rateLimited(`events:${rateBucketKey(request, env)}`, EVENTS_LIMIT, EVENTS_WINDOW_MS)) {
      return apiJsonResponse({ ok: false, error: "rate_limited" }, 429);
    }
    return storeEvent(request, env);
  }
  // Sign-in readiness. The one key is `sign_in_ready`: true only when this
  // site's own Google sign-in client is configured (the id and secret the
  // sign-in route would use). No other key is sent.
  if (path === "/api/auth/config" && request.method === "GET") {
    const signInReady = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
    return apiJsonResponse({ sign_in_ready: signInReady }, 200);
  }
  // A sign-in start route with no configured client: a script's fetch gets
  // the 409 the page checks for, a browser is sent to a page of this site
  // that says sign-in is not set up (never raw JSON). True for every
  // provider's start route the Worker exposes.
  if (/^\/api\/auth\/[^/]+\/start$/.test(path)) {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      const wantsHtml = (request.headers.get("Accept") ?? "").includes("text/html")
        && !(request.headers.get("Sec-Fetch-Mode") === "cors" || request.headers.get("X-Requested-With"));
      if (wantsHtml) {
        return Response.redirect(new URL("/privacy/", request.url).toString(), 302);
      }
      return apiJsonResponse({ error: "google_auth_not_configured" }, 409);
    }
  }
  if (request.method === "GET" || request.method === "HEAD") return apiServicePage(request.url, preview);
  return apiJsonResponse({ ok: false, error: "method_not_allowed" }, 405);
}

export default {
  async fetch(request, env, ctx) {
    const secureUrl = httpsRedirectFor(request.url);
    if (secureUrl) {
      const redirectHeaders = { Location: secureUrl, "Cache-Control": "public, max-age=3600" };
      // A preview keeps every page and redirect out of search engines.
      if (env.SHIPSITE_ENVIRONMENT === "preview") redirectHeaders["X-Robots-Tag"] = "noindex, nofollow";
      return new Response(null, { status: httpsRedirectStatus(request.method), headers: redirectHeaders });
    }
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return handleApiRequest(request, env, url);
    }
    const domainUrl = publicHostRedirect(request, env);
    if (domainUrl) {
      return new Response(null, { status: 301, headers: { Location: domainUrl, "Cache-Control": "public, max-age=3600" } });
    }
    const asset = await env.ASSETS.fetch(request);
    const response = await retainedStyle(request, asset, env, ctx);
    const headers = new Headers(response.headers);
    const cacheControl = cacheControlFor(new URL(request.url).pathname, response.status);
    if (cacheControl) headers.set("Cache-Control", cacheControl);
    // The assets layer answers a miss (404) with no Content-Type header at
    // all. Paired with the nosniff header this worker always sets, firefox
    // reports any such script/style miss as `blocked due to MIME type ("")
    // mismatch` — which reads like a serving bug and buried a propagation
    // 404 behind a MIME mystery (run_2873ca24-9c0-infra, 2026-08-12). A body
    // without a declared type is served as plain text, so the block message
    // names an honest type and the 404 stays diagnosable as a 404.
    if (!headers.has("Content-Type")) headers.set("Content-Type", "text/plain; charset=utf-8");
    // Mark Worker-served pages: lib/events.ts probes this header once per
    // load and only then sends analytics beacons, so a page served without
    // the Worker (the build check's static server, a mirror) puts nothing
    // on the wire and never calls an /api route the check cannot answer.
    if ((headers.get("Content-Type") ?? "").includes("text/html")) {
      headers.set("X-Shipsite-Sink", "events");
    }
    const preview = env.SHIPSITE_ENVIRONMENT === "preview";
    headers.set("Content-Security-Policy", `base-uri 'self'; object-src 'none'; frame-src 'self' https://www.youtube-nocookie.com${preview ? "" : " https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google https://fundingchoicesmessages.google.com"}; frame-ancestors ${preview ? "https://shipsite.ai https://www.shipsite.ai" : "'none'"}; form-action 'self' https://accounts.google.com https://connect.stripe.com`);
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    headers.set("X-Content-Type-Options", "nosniff");
    if (!preview) headers.set("X-Frame-Options", "DENY");
    else headers.delete("X-Frame-Options");
    // Search engines: a preview answers noindex on every page; production
    // says neither.
    if (preview) headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.set("Referrer-Policy", referrerPolicyFor(request.url));
    headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
    if (env.CF_VERSION_METADATA?.id) headers.set("X-Shipsite-Worker-Version", env.CF_VERSION_METADATA.id);
    const enforceScriptSrc = String(env.CSP_SCRIPT_SRC ?? "").toLowerCase() === "enforce";
    if (enforceScriptSrc && (headers.get("Content-Type") ?? "").toLowerCase().includes("text/html")) {
      const manifest = await loadCspManifest(env, request.url);
      // Unknown paths serve the exported 404 page, so its hashes are the
      // right ones for every 404 response regardless of the requested path.
      const routeKey = response.status === 404 ? "/404" : cspRouteKey(new URL(request.url).pathname);
      const hashes = manifest?.routes?.[routeKey];
      if (Array.isArray(hashes)) {
        const hosts = Array.isArray(manifest.hosts) ? manifest.hosts : [];
        const scriptSrc = ["script-src 'self' 'wasm-unsafe-eval' blob:", ...hosts, ...hashes.map((hash) => `'${hash}'`)].join(" ");
        headers.set("Content-Security-Policy", `${headers.get("Content-Security-Policy")}; ${scriptSrc}; worker-src 'self' blob:`);
      } else if (manifest) {
        console.warn(`csp-route-unmapped:${routeKey} — withholding script-src (fail-open)`);
      }
    }
    const status = permanentRedirectStatus(response.status);
    // A HEAD request is answered bodyless: rebuilding a HEAD response from
    // the asset body stream makes Chromium abort it with net::ERR_ABORTED
    // even though the headers arrive — every sink probe (lib/events.ts)
    // then reads as a failed request in the browser's network log.
    const body = request.method === "HEAD" ? null : response.body;
    return new Response(body, { status, statusText: status === response.status ? response.statusText : "Permanent Redirect", headers });
  },
};
