import { cspMode } from "@/lib/security/csp";

/**
 * Runs once when the server process starts.
 *
 * Its only job is to close a gap that is otherwise invisible. The
 * Content-Security-Policy is built in next.config.ts, which Next resolves at
 * **build** time and bakes into the routes manifest — so the mode in force is
 * the mode that was set when the build ran, not the one in the environment the
 * server was started with. `CSP_BUILD_MODE` carries the build-time value into
 * the bundle; this compares it against the live `CSP_MODE` and speaks up when
 * they differ.
 *
 * Why that matters more than a log line usually does: setting a variable that
 * silently does nothing is the failure mode this codebase deliberately avoids
 * everywhere else. `main.py` refuses to boot on a placeholder secret, the
 * storefront 404s rather than serving a demo cabinet, and the dependency audit
 * fails when its baseline goes stale. A CSP toggle that appears to work and
 * does not would be the one exception, and the dangerous direction — a build
 * that *enforces* while the operator believes it is only reporting — can take
 * analytics or a checkout integration down with nothing in the logs to explain
 * it.
 *
 * On Fly the image is rebuilt on every deploy, so the two normally agree; the
 * check catches the case where someone changes CSP_MODE with `fly secrets set`
 * and restarts — the obvious thing to try, which would silently do nothing.
 */
export async function register() {
  // register() is called for every runtime the app is compiled into. The
  // comparison belongs to the Node server process, which is the one that reads
  // the environment it was started with.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // The NEXT_RUNTIME test sits right on the import so the edge bundle drops it (postgres needs Node).
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.DATABASE_URL) {
    // First boot with a database: the existing catalogue appears in the admin panel by itself.
    import("@/lib/admin/seed")
      .then(({ autoSeedCatalog }) => autoSeedCatalog())
      .then((result) => {
        if (result?.seeded) console.log(`[catalog] built-in catalogue copied to the database: ${result.seeded} products`);
      })
      .catch((err: Error) => console.error("[catalog] auto-seed skipped:", err.message));
    // SMS / Telegram outbox and marketing flows (lib/messaging/worker.ts). Never throws.
    import("@/lib/messaging/worker")
      .then(({ startMessageWorker }) => startMessageWorker())
      .catch((err: Error) => console.error("[messages] worker not started:", err.message));
    /*
      The image is built without a database, so the pages prerendered at
      build time hold the built-in catalogue. Once the server listens, the
      cache is marked stale and the next visit renders from Postgres
      (lib/ops/clock-events.ts → refreshAfterBoot).
    */
    setTimeout(() => {
      import("@/lib/ops/clock-events")
        .then(({ refreshAfterBoot }) => refreshAfterBoot())
        .then((ok) => console.log(ok ? "[catalog] prerendered pages marked stale after boot" : "[catalog] boot refresh did not run"))
        .catch((err: Error) => console.error("[catalog] boot refresh failed:", err.message));
    }, 15_000).unref?.();
  }
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NODE_ENV === "production") {
    // Fill the image and page caches before the first visitors do (lib/ops/warm.ts).
    setTimeout(() => {
      import("@/lib/ops/warm")
        .then(({ warmCaches }) => warmCaches())
        .then(({ pages, images }) => console.log(`[warmup] ${pages} pages, ${images} images cached`))
        .catch((err: Error) => console.error("[warmup] skipped:", err.message));
    }, 30_000).unref?.();
  }
  if (process.env.NEXT_RUNTIME === "nodejs") warnMissingSecrets();
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.SMS_FAKE === "1" && (process.env.GOVITA_PRODUCTION === "1" || process.env.VERCEL_ENV === "production")) {
    console.warn("[sms] SMS_FAKE=1 is ignored on a live deployment — real SMS settings are used.");
  }

  const built = process.env.CSP_BUILD_MODE;
  const runtime = cspMode(process.env.CSP_MODE);

  if (!built) {
    // Not stamped, so this build predates the check. Say nothing rather than
    // guess: a warning that cannot be trusted is worse than none.
    return;
  }

  if (built === "off") {
    if (runtime !== "off") {
      console.warn(
        `[csp] This build was made with CSP off and serves no Content-Security-Policy header. ` +
          `CSP_MODE is "${runtime}" at runtime, which has no effect — the policy is chosen at build time. Rebuild with CSP_MODE=${runtime} to change it.`,
      );
    }
    return;
  }

  if (built === runtime) {
    console.log(`[csp] ${built === "enforce" ? "enforcing" : "report-only"} (build-time mode, as expected)`);
    return;
  }

  // The two directions are not equally bad, so they do not get the same message.
  const detail =
    built === "enforce"
      ? `This build BLOCKS violations. Anything the policy does not allow is already being refused for real visitors.`
      : `This build only REPORTS violations; nothing is blocked yet.`;

  console.warn(
    `[csp] CSP_MODE at runtime is "${runtime}" but this build was made with CSP_MODE="${built}", and the build-time value is the one in force. ${detail} ` +
      `The policy is baked in at build time — set CSP_MODE before building, then rebuild.`,
  );
}

/*
  Keys the code reads lazily — the first email opt-in, the first SMS link, the
  first saved integration — fail only when that moment comes, often in the
  middle of a customer's request. On a live deploy each missing one is named
  once at boot instead. A warning, not a refusal: the shop still sells
  without them.
*/
function warnMissingSecrets() {
  const live = Boolean(process.env.FLY_APP_NAME) || process.env.GOVITA_PRODUCTION === "1" || process.env.VERCEL_ENV === "production";
  if (!live) return;
  const missing: string[] = [];
  const need = (name: string, ok: boolean) => {
    if (!ok) missing.push(name);
  };
  if (process.env.DATABASE_URL) {
    need("ADMIN_SESSION_SECRET (≥ 32 characters)", (process.env.ADMIN_SESSION_SECRET?.trim().length ?? 0) >= 32);
    need("INTEGRATION_ENCRYPTION_KEY", Boolean(process.env.INTEGRATION_ENCRYPTION_KEY?.trim()));
    // These two are refused on a live deploy when the first message link or points code needs them.
    need("MESSAGE_LINK_SECRET", Boolean(process.env.MESSAGE_LINK_SECRET?.trim()));
    need("LOYALTY_SECRET", Boolean(process.env.LOYALTY_SECRET?.trim()));
  }
  if (process.env.RESEND_API_KEY) need("EMAIL_TOKEN_SECRET", Boolean(process.env.EMAIL_TOKEN_SECRET?.trim()));
  if (missing.length) console.warn(`[config] missing on a live deploy: ${missing.join(", ")} — see .env.example`);
}
