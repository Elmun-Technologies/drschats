/**
 * The Content-Security-Policy, derived from what the site is actually
 * configured to load rather than from a list someone once wrote down.
 *
 * Two decisions drive the shape of this file.
 *
 * **Why the policy is computed, not constant.** By default every third-party
 * origin is conditional on the integration that needs it: an analytics host
 * appears only when its environment ID is set, and the API origin only when
 * `NEXT_PUBLIC_API_URL` is. Admin-managed analytics IDs are runtime values,
 * though, and a build-time CSP cannot read Postgres. Deployments that want to
 * change analytics IDs from `/admin/integrations` explicitly set
 * `ADMIN_ANALYTICS_CSP=on`; that opt-in allows only the four supported vendor
 * origin lists. Without it, the tighter environment-derived policy remains.
 *
 * **Why it ships report-only.** The storefront renders 1000+ inline `<script>`
 * tags per page (Next.js streams the RSC payload inline) and hundreds of inline
 * `style=` attributes, so `script-src` and `style-src` both need
 * `'unsafe-inline'` and a nonce-based policy is not available without moving
 * the whole document into middleware. That is worth saying plainly: this CSP
 * does not stop an injected inline script. What it does stop is an injected
 * script *from somewhere else*, plus clickjacking, `<base>` hijacking, plugins
 * and form exfiltration — which is most of the practical value, and it is real.
 *
 * The reason it starts report-only anyway is the part that cannot be measured
 * from here: GTM, Meta Pixel and Yandex Metrika each inject further resources
 * of their own at runtime, and none of those IDs are configured yet. Turning
 * enforcement on before anyone has watched a report with real tags loaded would
 * be guessing. Flip `CSP_MODE=enforce` once the console has been quiet for a
 * few days with analytics enabled.
 *
 * **This is evaluated at build time, and for the analytics part that is not a
 * compromise.** `headers()` in next.config.ts is resolved when the build runs
 * and baked into the routes manifest, so changing `CSP_MODE` on a running
 * server does nothing until the next build. Measured rather than assumed:
 * building with `CSP_MODE=enforce NEXT_PUBLIC_GTM_ID=…` and then starting the
 * server with no environment at all still served the enforcing header and the
 * GTM origin.
 *
 * For environment-managed analytics IDs, the CSP and build-time fallback use
 * the same `NEXT_PUBLIC_*` snapshot. In admin-managed mode, the allowlist is
 * instead deliberately widened at build time by `ADMIN_ANALYTICS_CSP=on`; the
 * browser fetches only the current public IDs from `/api/public/analytics` and
 * never receives server secrets. `CSP_MODE` is still a build-time header choice,
 * not a runtime switch: src/instrumentation.ts compares the two at boot and says
 * so out loud.
 *
 * In this repository's actual deployment that trap is closed: the storefront
 * runs on Vercel, which rebuilds on every deploy, and docker-compose.yml
 * contains only postgres, redis, meilisearch and the FastAPI backend — there is
 * no storefront image and no root Dockerfile. The warning earns its place
 * anyway, because "restart with a different CSP_MODE" is exactly what someone
 * self-hosting `next start` would try, and a variable that appears to work and
 * does not is the one failure mode this codebase refuses to leave silent.
 */

/** What the policy is allowed to do. `off` emits no header at all. */
export type CspMode = "off" | "report-only" | "enforce";

/**
 * Hosts product imagery may come from.
 *
 * This is the single source for both `images.remotePatterns` in next.config.ts
 * and `img-src` below, so the two cannot drift — a host the optimiser is
 * allowed to fetch but the policy forbids would fail in a way that looks like a
 * broken image rather than a security rule.
 *
 * A `**.` prefix means "this host and any subdomain", matching the convention
 * next/image already uses; `toCspSource()` translates it to CSP's `*.` form.
 */
function storageCdnHost(): string[] {
  const raw = process.env.STORAGE_PUBLIC_URL?.trim();
  if (!raw) return [];
  try {
    return [new URL(raw).hostname];
  } catch {
    return [];
  }
}

/*
  Admin-uploaded product photos (Tigris on Fly.io): this deployment's own
  bucket. "**.fly.storage.tigris.dev" let the image optimiser fetch from
  anyone's bucket — an open image proxy on our bandwidth. The bucket name is
  a build argument (Dockerfile, fly-deploy.yml) because next.config.ts is
  resolved at build time; a build without it keeps the wildcard rather than
  breaking every uploaded photo.
*/
function tigrisHosts(): string[] {
  const bucket = process.env.BUCKET_NAME?.trim().toLowerCase();
  if (!bucket || !/^[a-z0-9][a-z0-9.-]{1,62}$/.test(bucket)) return ["**.fly.storage.tigris.dev"];
  return [`${bucket}.fly.storage.tigris.dev`];
}

export const REMOTE_IMAGE_HOSTS: readonly string[] = [
  "**.uzum.uz",
  "cdn.sanity.io",
  "shop-flow.uz",
  "**.shop-flow.uz",
  ...tigrisHosts(),
  // …or the CDN in front of it, when one is configured.
  ...storageCdnHost(),
];

/**
 * Whether an image URL can be rendered: a file the site serves itself, or an
 * https URL on a host above. The admin panel stores only URLs that pass — an
 * unlisted host would make next/image reject the page at render time.
 */
export function isAllowedImageUrl(url: string): boolean {
  if (/^\/(?!\/)\S+$/.test(url)) return true;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  return REMOTE_IMAGE_HOSTS.some((h) =>
    h.startsWith("**.") ? parsed.hostname === h.slice(3) || parsed.hostname.endsWith(h.slice(2)) : parsed.hostname === h,
  );
}

/**
 * Analytics providers, keyed by the env var that switches each one on.
 *
 * Mirrors `src/components/analytics/Analytics.tsx`: a tag is rendered only when
 * its ID is set, so its origins belong in the policy only then too. The origins
 * per provider are the ones that tag is known to touch — the loader script, the
 * hosts it beacons to, and the hosts it draws pixels from.
 */
const ANALYTICS_PROVIDERS = {
  NEXT_PUBLIC_GTM_ID: ["https://www.googletagmanager.com"],
  NEXT_PUBLIC_GA4_ID: [
    "https://www.googletagmanager.com",
    "https://www.google-analytics.com",
    "https://analytics.google.com",
    "https://region1.google-analytics.com",
  ],
  NEXT_PUBLIC_META_PIXEL_ID: [
    "https://connect.facebook.net",
    "https://www.facebook.com",
    "https://facebook.com",
  ],
  NEXT_PUBLIC_YANDEX_METRIKA_ID: [
    "https://mc.yandex.ru",
    "https://mc.yandex.com",
    "https://mc.yandex.uz",
  ],
} as const;

/** Video embeds (`src/lib/content/stories.sanity.ts`) and the courier-pin map preview at checkout (LocationPicker). */
const FRAME_HOSTS = ["https://www.youtube-nocookie.com", "https://www.openstreetmap.org"];

const MODES: readonly CspMode[] = ["off", "report-only", "enforce"];

/**
 * Reads `CSP_MODE`, defaulting to report-only.
 *
 * An unrecognised value falls back rather than throwing: a typo in a deploy
 * variable should not take the storefront down, and report-only is the safe
 * reading of "I meant to turn this on".
 */
export function cspMode(raw: string | undefined): CspMode {
  const value = (raw ?? "").trim().toLowerCase();
  return (MODES as readonly string[]).includes(value) ? (value as CspMode) : "report-only";
}

/** The header name for a mode. Report-Only and enforcing are different headers. */
export function cspHeaderName(mode: CspMode): string {
  return mode === "enforce" ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only";
}

/*
  Telegram Web (web.telegram.org) shows a Mini App in an iframe; the mobile
  and desktop apps use a native webview and need nothing. Framing is opened
  to that one origin, and only once the club bot is configured.
*/
const TELEGRAM_WEB = "https://web.telegram.org";

/*
  Yandex Metrika's Webvisor replays a session by loading the page inside the
  Metrika interface, so it needs the same exception — but only when Metrika
  can be on at all (a build-time ID, or admin-managed analytics).
*/
const WEBVISOR = ["https://metrika.yandex.ru", "https://metrika.yandex.uz", "https://metrika.yandex.com", "https://*.webvisor.com"];

/*
  The official Mini App SDK, fetched only when a tab really is inside Telegram
  (lib/telegram/mini-app.ts). It is what carries the native BackButton and
  MainButton events; the plain postEvent bridge cannot receive them. Allowed
  only when the club bot is configured, i.e. when a Mini App can exist at all.
*/
const TELEGRAM_SDK = "https://telegram.org";

/** Who may frame the site: ourselves, plus Telegram Web when the Mini App is on and Webvisor when Metrika may run. */
export function frameAncestors(env: Record<string, string | undefined> = process.env): string[] {
  const out = ["'self'"];
  if (env.NEXT_PUBLIC_TELEGRAM_CLUB_BOT?.trim()) out.push(TELEGRAM_WEB);
  if (env.ADMIN_ANALYTICS_CSP === "on" || env.NEXT_PUBLIC_YANDEX_METRIKA_ID?.trim()) out.push(...WEBVISOR);
  return out;
}

/**
 * The anti-framing headers. Without the Mini App it is X-Frame-Options:
 * SAMEORIGIN, as before. X-Frame-Options cannot name another origin, so with
 * the Mini App an *enforced* frame-ancestors policy replaces it — even while
 * the main policy is report-only, framing stays enforced. In enforce mode the
 * main policy already carries frame-ancestors and nothing is added.
 */
export function framingHeaders(env: Record<string, string | undefined> = process.env): { key: string; value: string }[] {
  const ancestors = frameAncestors(env);
  if (ancestors.length === 1) return [{ key: "X-Frame-Options", value: "SAMEORIGIN" }];
  if (cspMode(env.CSP_MODE) === "enforce") return [];
  return [{ key: "Content-Security-Policy", value: `frame-ancestors ${ancestors.join(" ")}` }];
}

/** `**.uzum.uz` → `https://*.uzum.uz`; `cdn.sanity.io` → `https://cdn.sanity.io`. */
function toCspSource(host: string): string {
  return `https://${host.replace(/^\*\*\./, "*.")}`;
}

/** The origin part of a URL, as a CSP source. Returns null for anything unusable. */
function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return null;
  }
}

/** Deduplicate while keeping order, so the header stays readable in DevTools. */
function unique(values: string[]): string[] {
  return [...new Set(values)];
}

/**
 * Builds the policy for a given configuration.
 *
 * `env` is passed in rather than read from `process.env` so a test can ask what
 * the policy would be for any configuration without mutating global state — and
 * so next.config.ts can call it with whatever it has at build time.
 */
export function buildContentSecurityPolicy(
  env: Record<string, string | undefined> = process.env,
): string {
  // Runtime admin IDs cannot be known while headers() is compiled, so this
  // explicit opt-in allowlists only the vendor hosts we already support.
  const analytics: string[] = [];
  if (env.ADMIN_ANALYTICS_CSP === "on") {
    analytics.push(...Object.values(ANALYTICS_PROVIDERS).flat());
  } else {
    for (const [variable, origins] of Object.entries(ANALYTICS_PROVIDERS)) {
      if (env[variable]?.trim()) analytics.push(...origins);
    }
  }

  // The account API is called straight from the browser, so it needs
  // connect-src. Server-side calls (Resend, Telegram, Shopflow, Sanity queries)
  // are not governed by CSP at all and deliberately do not appear here.
  const apiOrigin = originOf(env.NEXT_PUBLIC_API_URL);

  const directives: Record<string, string[]> = {
    // Anything not named below must come from us.
    "default-src": ["'self'"],

    /*
      'unsafe-inline' is required, not preferred: Next.js streams the RSC
      payload as inline <script>self.__next_f.push(…)</script>, and every
      analytics tag in Analytics.tsx is an inline snippet. Removing it needs
      per-request nonces threaded through middleware, which is a larger change
      than this file. The origin allowlist is what still does work here — an
      injected <script src="https://evil.example"> is blocked even though an
      injected inline one is not.
    */
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(env.NEXT_PUBLIC_TELEGRAM_CLUB_BOT?.trim() ? [TELEGRAM_SDK] : []),
      ...analytics,
    ],

    // Inline style= attributes are used throughout (410 on a catalogue page).
    "style-src": ["'self'", "'unsafe-inline'"],

    /*
      Product imagery reaches the browser as /_next/image?url=… — the optimiser
      fetches the remote host server-side — so in principle 'self' alone would
      do today. The remote hosts are listed anyway because a plain <img> that
      skips the optimiser is an easy thing to write, and because this list is
      shared with remotePatterns and so cannot disagree with it.
    */
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      ...REMOTE_IMAGE_HOSTS.map(toCspSource),
      ...analytics,
    ],

    "font-src": ["'self'", "data:"],

    /*
      Fetches the browser makes: our own API routes, the account API when it is
      deployed, and analytics beacons. Nothing else — no third party gets to
      receive a request from a visitor's browser unless it is configured.
    */
    "connect-src": [
      "'self'",
      ...(apiOrigin ? [apiOrigin] : []),
      ...analytics,
    ],

    "frame-src": ["'self'", ...FRAME_HOSTS],
    // Supersedes X-Frame-Options, which stays for older clients.
    "frame-ancestors": frameAncestors(env),
    "object-src": ["'none'"],
    // A <base> tag would rewrite every relative URL on the page.
    "base-uri": ["'self'"],
    // Forms post to us only; stops a hijacked form exfiltrating to a third party.
    "form-action": ["'self'"],
    "manifest-src": ["'self'"],
    // public/sw.js is registered from /sw.js.
    "worker-src": ["'self'", "blob:"],
  };

  const parts = Object.entries(directives)
    .map(([name, values]) => `${name} ${unique(values).join(" ")}`)
    // Applied last: it only affects http: subresources and the site is https:
    // in production, so it is a backstop against mixed content rather than a
    // rule that changes anything on a correctly served page.
    .concat(["upgrade-insecure-requests"]);

  return parts.join("; ");
}

/**
 * The header pair for a configuration, or null when CSP is switched off.
 *
 * Returned as a pair because the name changes with the mode, and a caller that
 * had to remember which name goes with which value would eventually get it
 * wrong — emitting an enforcing policy under the Report-Only header is a
 * silent no-op, and the reverse is an outage.
 */
export function cspHeaders(
  env: Record<string, string | undefined> = process.env,
): { key: string; value: string } | null {
  const mode = cspMode(env.CSP_MODE);
  if (mode === "off") return null;

  const value = buildContentSecurityPolicy(env);

  /*
    Violations go to the site's own collector, /api/csp-report (a daily count
    per directive and blocked origin, rate-limited — see the route), so the
    report-only policy can be judged on real traffic before it is enforced.
    `report-uri` for Firefox and older browsers, `report-to` (with the
    Reporting-Endpoints header, reportingHeaders) for the rest.
    CSP_REPORT_URI=off turns reporting off; any other value replaces the URL.
  */
  const reportUri = cspReportUri(env);
  return {
    key: cspHeaderName(mode),
    value: reportUri ? `${value}; report-uri ${reportUri}; report-to ${REPORT_GROUP}` : value,
  };
}

const REPORT_GROUP = "csp";

export function cspReportUri(env: Record<string, string | undefined> = process.env): string | null {
  const raw = env.CSP_REPORT_URI?.trim();
  if (raw === "off") return null;
  return raw || "/api/csp-report";
}

/** The Reporting API endpoint `report-to` names; empty when reporting is off. */
export function reportingHeaders(env: Record<string, string | undefined> = process.env): { key: string; value: string }[] {
  if (cspMode(env.CSP_MODE) === "off") return [];
  const uri = cspReportUri(env);
  return uri ? [{ key: "Reporting-Endpoints", value: `${REPORT_GROUP}="${uri}"` }] : [];
}

/*
  The admin panel's own policy, always enforced, whatever CSP_MODE says for
  the storefront. The panel loads no third-party script, font or beacon, so
  it can be strict: scripts and fetches from this origin only, no framing by
  other sites, forms post here only. 'unsafe-inline' stays for Next's inline
  RSC payload. A second, enforced policy narrows the storefront's (browsers
  apply every CSP header they get), so analytics origins never reach /admin.
*/
export function adminCspHeader(env: Record<string, string | undefined> = process.env): { key: string; value: string } {
  const dev = env.NODE_ENV === "development";
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${REMOTE_IMAGE_HOSTS.map(toCspSource).join(" ")}`,
    "font-src 'self' data:",
    `connect-src 'self'${dev ? " ws: wss:" : ""}`,
    "frame-src 'self'",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];
  const uri = cspReportUri(env);
  if (uri) directives.push(`report-uri ${uri}`);
  return { key: "Content-Security-Policy", value: directives.join("; ") };
}
