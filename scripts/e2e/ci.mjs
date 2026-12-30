/*
  The database-backed paths, end to end, against a production build:

    BASE_URL=http://localhost:3000 DATABASE_URL=… ADMIN_SETUP_TOKEN=… \
    PAYME_TEST_KEY=… CLICK_SECRET_KEY=… node scripts/e2e/ci.mjs

  The server must run with the same DATABASE_URL, ADMIN_SETUP_TOKEN and the
  Payme/Click env keys (PAYME_MERCHANT_ID, PAYME_TEST_KEY, CLICK_SERVICE_ID,
  CLICK_MERCHANT_ID, CLICK_SECRET_KEY), and with OCTO_SHOP_ID, OCTO_SECRET and
  OCTO_API_URL=http://localhost:<port>, where this script answers as Octobank
  (octo-bank.mjs), and YANDEX_DELIVERY_API_URL=http://localhost:<port>, where it
  answers as Yandex Delivery (yandex-delivery.mjs). The script switches the gateways on
  in site_settings itself. Run on an empty database (CI): it creates the first
  admin. Exit code 1 when any check fails.
*/
import { createHash, createHmac } from "node:crypto";
import { BASE, check, db, openBrowser, summary } from "./lib.mjs";
import { startOctoBank } from "./octo-bank.mjs";
import { startYandexDelivery } from "./yandex-delivery.mjs";

const SETUP = process.env.ADMIN_SETUP_TOKEN ?? "";
const PAYME_KEY = process.env.PAYME_TEST_KEY ?? "";
const RECEIPT_LINK = "https://ofd.soliq.uz/check?t=EP000000000025&r=121&c=20261229111345&s=800031554082";
const CLICK_SECRET = process.env.CLICK_SECRET_KEY ?? "";
const CLICK_SERVICE = process.env.CLICK_SERVICE_ID ?? "";
const OCTO_API = process.env.OCTO_API_URL || "http://localhost:4010";
const YANDEX_API = process.env.YANDEX_DELIVERY_API_URL || "http://localhost:4011";
const OWNER = { email: "owner@e2e.local", password: "owner-parol-123456", name: "E2E Owner" };
const OPERATOR = { email: "operator@e2e.local", password: "operator-parol-123456", name: "E2E Operator" };

const sql = await db();
const browser = await openBrowser();
const bank = await startOctoBank({ port: Number(new URL(OCTO_API).port), base: BASE, shopId: process.env.OCTO_SHOP_ID ?? "", secret: process.env.OCTO_SECRET ?? "" });
const yandex = await startYandexDelivery({ port: Number(new URL(YANDEX_API).port), token: "e2e-yandex-token" });

/* ---------- helpers ---------- */

function totp(base32, now = Date.now()) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const ch of base32.replace(/\s/g, "").toUpperCase()) {
    value = (value << 5) | alphabet.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(Math.floor(now / 30000)));
  const mac = createHmac("sha1", Buffer.from(bytes)).update(msg).digest();
  const offset = mac[mac.length - 1] & 0xf;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1e6).padStart(6, "0");
}

async function page(width = 1440) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const p = await ctx.newPage();
  // E2E_CPU_THROTTLE=6 imitates a slow CI runner locally (hydration races show up there first).
  if (process.env.E2E_CPU_THROTTLE) {
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.E2E_CPU_THROTTLE) });
  }
  // Nothing outside the site under test; the gateways are caught, not visited.
  await p.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (/paycom\.uz|click\.uz/.test(url.hostname)) return route.fulfill({ status: 200, body: "gateway" });
    if (url.hostname !== new URL(BASE).hostname && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") return route.abort();
    return route.continue();
  });
  return p;
}

async function dismissConsent(p) {
  const accept = p.getByRole("button", { name: /qabul qilaman|rad etish|принять|отклонить/i }).first();
  if (await accept.isVisible().catch(() => false)) await accept.click().catch(() => {});
}

/**
  One product into the cart and a pickup order with the given payment choice; returns the gateway URL if any.
  `buyNow`: the first-visit way — «Hoziroq sotib olish» on the product page, which must land on the short form (/cart?buy=now).
*/
async function placeOrder({ phone, pay, buyNow = false, testLink = "", after = null, locate = false }) {
  const p = await page();
  let gateway = null;
  p.on("request", (r) => {
    if (/paycom\.uz|click\.uz/.test(r.url()) || r.url().startsWith(`${OCTO_API}/pay/`)) gateway = r.url();
  });
  if (testLink) await p.goto(testLink);
  await p.goto(`${BASE}/uz/products`, { waitUntil: "networkidle" });
  await dismissConsent(p);
  const hrefs = ["payme", "click", "octo"].includes(pay)
    ? ["/uz/product/swiss-energy-coffee-edel-500g"]
    : [...new Set(await p.locator('a[href*="/uz/product/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href"))))].slice(0, 4);
  /*
    On a slow runner the button can be clicked before React has hydrated it,
    and the click does nothing; and after the first order the catalogue is
    re-read from the database, so the first card may be a product that is not
    on sale. Click until the cart store really holds a line, product by product.
  */
  const cartLines = () =>
    p.evaluate(() => {
      try {
        return JSON.parse(localStorage.getItem("govita-cart") ?? "{}").state?.lines?.length ?? 0;
      } catch {
        return 0;
      }
    });
  for (const href of hrefs) {
    if ((await cartLines()) > 0) break;
    await p.goto(`${BASE}${href}`, { waitUntil: "networkidle" });
    await dismissConsent(p);
    const add = p.getByRole("button", { name: buyNow ? /hoziroq sotib olish/i : /savatga qoʻshish|savatga qo'shish/i }).first();
    if (!(await add.isVisible().catch(() => false))) continue;
    if (buyNow) {
      // Same hydration retry, but the click navigates: wait for the order form instead of the store.
      for (let attempt = 0; attempt < 5 && !/\/cart\?buy=now/.test(p.url()); attempt++) {
        await add.click({ timeout: 5000 }).catch(() => {});
        await p.waitForURL(/\/uz\/cart\?buy=now/, { timeout: 6000 }).catch(() => {});
      }
      if (/\/cart\?buy=now/.test(p.url())) break;
      continue;
    }
    for (let attempt = 0; attempt < 5 && (await cartLines()) === 0; attempt++) {
      await add.click().catch(() => {});
      await p.waitForFunction(() => (localStorage.getItem("govita-cart") ?? "").includes('"lines":[{'), null, { timeout: 4000 }).catch(() => {});
    }
  }
  if (buyNow) {
    await p.waitForURL(/\/uz\/cart\?buy=now/, { timeout: 30000 });
    if ((await cartLines()) !== 1) throw new Error("«Hoziroq sotib olish» should leave exactly one line in the cart");
  } else {
    await p.goto(`${BASE}/uz/cart`, { waitUntil: "networkidle" });
  }
  await dismissConsent(p);
  await p.locator('input[autocomplete="name"]').waitFor({ timeout: 30000 });
  if (pay === "payme") {
    for (const id of ["payme", "click"]) {
      const choice = p.locator(`input[name="pay-choice"][value="${id}"]`);
      check(`${id} stays visible but disabled for missing fiscal codes`, await choice.isDisabled() && await choice.locator("..").isVisible());
    }
    check("cash-only cart explains the restriction", (await p.locator("#payment-note").innerText()).includes("Onlayn toʻlov"));
    await sql`update products set package_code = '1390942' where id = 'p-coffee-edel-500' and package_code is null`;
    await p.reload({ waitUntil: "networkidle" });
    await p.locator('input[autocomplete="name"]').waitFor();
    for (const id of ["payme", "click"]) {
      const choice = p.locator(`input[name="pay-choice"][value="${id}"]`);
      check(`${id} is enabled for Edel after restoring the retail pack`, await choice.isEnabled());
    }
  }
  await p.locator('input[autocomplete="name"]').fill("E2E Mijoz");
  await p.locator('input[autocomplete="tel"]').fill(phone);
  const pick = async (name, value) => {
    const label = p.locator(`label:has(input[type="radio"][name="${name}"][value="${value}"])`).first();
    if (await label.count()) await label.click();
    else await p.locator(`input[type="radio"][value="${value}"]`).first().check({ force: true });
  };
  if (locate) {
    await pick("method", "courier");
    await liveAddress(p);
  } else {
    await pick("method", "pickup");
  }
  await pick("pay-choice", pay);
  // Desktop and phone each draw a submit button; the visible one is the customer's.
  await p.locator('button[type="submit"]:visible', { hasText: /buyurtmani yuborish/i }).first().click();
  await p.waitForTimeout(6000);
  const url = p.url();
  const result = after ? await after(p) : undefined;
  await p.context().close();
  return { gateway, url, result };
}

/** «Joylashuvimni aniqlash»: the live place replaces an autofilled address, and a point abroad leaves no pin. */
async function liveAddress(p) {
  let reply = { status: 422, json: { error: "outside" } };
  await p.route("**/api/geo/reverse", (route) => route.fulfill(reply));
  await p.context().grantPermissions(["geolocation"]);
  const values = () => p.evaluate(() => ["region", "district", "street"].map((n) => document.querySelector(`#checkout-form [name="${n}"]`)?.value));
  const locate = p.getByRole("button", { name: /joylashuvimni aniqlash|qayta aniqlash/i });

  await p.locator('select[name="region"]').selectOption("tashkent");
  const towns = await p.locator('select[name="district"] option').allInnerTexts();
  check("checkout: the town is chosen from the region's list", towns.includes("Chirchiq shahri") && towns.includes("Qibray tumani") && !towns.includes("Dushanbe"));
  await p.locator('select[name="district"]').selectOption("Chirchiq shahri");
  await p.locator('input[name="street"]').fill("Old Street 1, Apt 2");

  await p.context().setGeolocation({ latitude: 38.5737, longitude: 68.7864, accuracy: 20 });
  await locate.click();
  await p.getByText("Oʻzbekistondan tashqarida").waitFor({ timeout: 15000 }).catch(() => {});
  check("checkout: a point abroad is refused and leaves no pin", (await p.getByText("Oʻzbekistondan tashqarida").count()) === 1 && (await p.locator("#checkout-form iframe").count()) === 0);

  reply = { status: 200, json: { region: "tashkentCity", district: "yangihayot", street: "Yangi koʻcha, 8" } };
  await p.context().setGeolocation({ latitude: 41.2, longitude: 69.22, accuracy: 20 });
  await locate.click();
  await p.waitForFunction(() => document.querySelector('#checkout-form [name="street"]')?.value.startsWith("Yangi"), null, { timeout: 15000 }).catch(() => {});
  const live = await values();
  check("checkout: the live place replaces the old address, district included", live.join("|") === "tashkentCity|yangihayot|Yangi koʻcha, 8", live.join("|"));
}

async function latestOrder(phoneTail) {
  const [row] = await sql`
    select number, total, status, payment_status, payment from orders
    where right(regexp_replace(customer->>'phone', '\\D', '', 'g'), 9) = ${phoneTail}
    order by id desc limit 1`;
  return row ?? null;
}

async function payme(method, params, key = PAYME_KEY) {
  const res = await fetch(`${BASE}/api/payments/payme`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Basic ${Buffer.from(`Paycom:${key}`).toString("base64")}` },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return res.json();
}

async function click(step, fields) {
  const r = { click_paydoc_id: "1", error: "0", error_note: "Success", sign_time: "2026-11-02 12:00:00", service_id: CLICK_SERVICE, merchant_prepare_id: "", ...fields };
  const prep = step === "complete" ? r.merchant_prepare_id : "";
  r.sign_string = createHash("md5").update(`${r.click_trans_id}${r.service_id}${CLICK_SECRET}${r.merchant_trans_id}${prep}${r.amount}${r.action}${r.sign_time}`).digest("hex");
  const res = await fetch(`${BASE}/api/payments/click/${step}`, { method: "POST", body: new URLSearchParams(r) });
  return res.json();
}

async function signIn(p, who, code) {
  await p.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
  await p.fill('input[name="email"]', who.email);
  await p.fill('input[name="password"]', who.password);
  await p.click('button[type="submit"]');
  await p.waitForURL(/\/admin(\/login\/verify|\/orders|$|\?)/, { timeout: 20000 }).catch(() => {});
  if (p.url().includes("/login/verify") && code) {
    await p.fill('input[name="code"]', code());
    await p.click('button[type="submit"]');
    await p.waitForURL((u) => !u.pathname.startsWith("/admin/login"), { timeout: 20000 }).catch(() => {});
  }
}

/* ---------- 1. health and the admin wall ---------- */

const health = await fetch(`${BASE}/api/health`);
check("health answers 200 with the database up", health.status === 200, `status ${health.status}`);

// Crossing 120px used to resize the header and let scroll anchoring toggle it forever.
const storefront = await page();
await storefront.goto(`${BASE}/uz/products`, { waitUntil: "networkidle" });
await dismissConsent(storefront);
const stableHeader = await storefront.locator("header").first().evaluate(async (header) => {
  const height = header.offsetHeight;
  for (const y of [119, 123, 160, 119]) {
    window.scrollTo({ top: y, behavior: "instant" });
    for (let i = 0; i < 8; i++) {
      await new Promise((resolve) => setTimeout(resolve, 50));
      const rect = header.getBoundingClientRect();
      if (Math.abs(window.scrollY - y) > 1 || Math.abs(rect.top) > 1 || header.offsetHeight !== height) return false;
    }
  }
  return true;
});
check("desktop header and scroll position stay stable in both directions", stableHeader);
await storefront.context().close();

/* ---------- 2. cash order ---------- */

const cash = await placeOrder({ phone: "+998901110001", pay: "cod", buyNow: true });
const cashOrder = await latestOrder("901110001");
check("cash order is saved", Boolean(cashOrder), cash.url);
check("cash order stays unpaid", cashOrder?.payment_status === "unpaid", cashOrder?.payment_status);
check("cash order lands on the success page", cash.url.includes("/checkout/success"), cash.url);
const trackParam = new URL(cash.url).searchParams.get("t");
if (trackParam) {
  const track = await fetch(`${BASE}/uz/track/${trackParam}`);
  const html = await track.text();
  check("signed tracking page opens", track.status === 200 && html.includes(cashOrder?.number ?? "∅"), `status ${track.status}`);
  check("tracking page shows no phone", !html.includes("901110001"));
} else check("success page carries a tracking link", false, cash.url);
const forged = await fetch(`${BASE}/uz/track/${cashOrder?.number}.AAAAAAAAAAAA`);
check("forged tracking link is a 404", forged.status === 404, `status ${forged.status}`);

/* ---------- 3. Payme ---------- */

// Exercise both paths using the same SKU in the disposable CI database.
// Assert the real seed pair before temporarily withholding just its package.
const edel = await sql`update products set package_code = null
  where id = 'p-coffee-edel-500' and mxik_code = '00901001001000000' and package_code = '1390942'
  returning id`;
check("Edel has the seeded receipt pair", edel.length === 1);
await sql`insert into site_settings (key, value) values ('payments.payme', 'on'), ('payments.payme.test', 'on'), ('payments.click', 'on')
          on conflict (key) do update set value = excluded.value`;
// Cached pages revalidate on their own; the checkout reads the switch fresh.
const pay = await placeOrder({ phone: "+998901110002", pay: "payme" });
const payOrder = await latestOrder("901110002");
check("Payme order is saved as pending", payOrder?.payment_status === "pending", payOrder?.payment_status);
check("checkout hands off to the Payme sandbox", Boolean(pay.gateway?.startsWith("https://test.paycom.uz/")), pay.gateway ?? pay.url);
if (pay.gateway && payOrder) {
  const decoded = Buffer.from(pay.gateway.split("/").pop(), "base64").toString();
  check("Payme link carries the saved total in tiyin", decoded.includes(`a=${payOrder.total * 100}`) && decoded.includes(`ac.order_id=${payOrder.number}`), decoded);
}
if (payOrder) {
  const account = { order_id: payOrder.number };
  const amount = payOrder.total * 100;
  check("Payme: wrong key is refused", (await payme("CheckPerformTransaction", { amount, account }, "wrong")).error?.code === -32504);
  check("Payme: wrong amount is refused", (await payme("CheckPerformTransaction", { amount: amount - 100, account })).error?.code === -31001);
  check("Payme: check allows", (await payme("CheckPerformTransaction", { amount, account })).result?.allow === true);
  const created = await payme("CreateTransaction", { id: "e2e-payme-1", time: Date.now(), amount, account });
  check("Payme: create", created.result?.state === 1, JSON.stringify(created));
  check("Payme: a second transaction waits", (await payme("CreateTransaction", { id: "e2e-payme-2", time: Date.now(), amount, account })).error?.code === -31099);
  const performed = await payme("PerformTransaction", { id: "e2e-payme-1" });
  check("Payme: perform", performed.result?.state === 2, JSON.stringify(performed));
  check("Payme: repeated perform returns the same answer", JSON.stringify((await payme("PerformTransaction", { id: "e2e-payme-1" })).result) === JSON.stringify(performed.result));
  check("Payme: order is paid", (await latestOrder("901110002"))?.payment_status === "paid");
  const fiscal = await payme("SetFiscalData", { id: "e2e-payme-1", type: "PERFORM", fiscal_data: { receipt_id: 121, status_code: 0, message: "accepted", terminal_id: "EP000000000025", fiscal_sign: "800031554082", qr_code_url: RECEIPT_LINK, date: "20261229111345" } });
  check("Payme: the fiscal receipt is taken", fiscal.result?.success === true, JSON.stringify(fiscal));
}

/* ---------- 4. Click ---------- */

const clk = await placeOrder({ phone: "+998901110003", pay: "click" });
const clickOrder = await latestOrder("901110003");
check("checkout hands off to Click", Boolean(clk.gateway?.startsWith("https://my.click.uz/services/pay")), clk.gateway ?? clk.url);
if (clickOrder) {
  const base = { click_trans_id: "e2e-c1", merchant_trans_id: clickOrder.number, amount: `${clickOrder.total}.00` };
  check("Click: wrong amount is refused", (await click("prepare", { ...base, click_trans_id: "e2e-c0", amount: "1.00", action: "0" })).error === -2);
  const prepared = await click("prepare", { ...base, action: "0" });
  check("Click: prepare", prepared.error === 0 && prepared.merchant_prepare_id > 0, JSON.stringify(prepared));
  const done = await click("complete", { ...base, action: "1", merchant_prepare_id: String(prepared.merchant_prepare_id) });
  check("Click: complete", done.error === 0, JSON.stringify(done));
  check("Click: order is paid", (await latestOrder("901110003"))?.payment_status === "paid");
  const bad = await click("complete", { ...base, action: "1", merchant_prepare_id: String(prepared.merchant_prepare_id), sign_time: "2026-11-02 12:00:01" });
  check("Click: a repeat is already paid", bad.error === -4, JSON.stringify(bad));
}

/* ---------- 5. Octobank (Visa, Mastercard) ---------- */

const offered = async () => (await (await fetch(`${BASE}/uz/cart`)).text()).includes("Octobank");
await sql`insert into site_settings (key, value) values ('payments.octo', 'on'), ('payments.octo.test', 'on'), ('payments.tin', '123456789')
          on conflict (key) do update set value = excluded.value`;
check("Octobank: test mode is not offered to customers", !(await offered()));
await sql`delete from site_settings where key = 'payments.octo.test'`;
const card = await placeOrder({
  phone: "+998901110004",
  pay: "octo",
  after: async (p) => {
    await p.locator("#pay").click();
    await p.waitForURL(/\/uz\/track\//, { timeout: 20000 }).catch(() => {});
    return { url: p.url(), text: await p.locator("main").innerText().catch(() => "") };
  },
});
const cardOrder = await latestOrder("901110004");
check("checkout hands off to Octobank", Boolean(card.gateway), card.url);
const asked = bank.seen.find((c) => "total_sum" in c.body)?.body;
check("Octobank: a real payment of the saved total with its receipt", asked?.test === false && asked?.total_sum === cardOrder?.total && asked?.basket?.[0]?.inn === "123456789", JSON.stringify({ ...asked, octo_secret: "…" }));
check("Octobank: the customer returns to a paid order", card.result?.url.includes("/uz/track/") && /toʻlangan|toʻlandi/i.test(card.result?.text ?? ""), card.result?.url);
check("Octobank: order is paid", (await latestOrder("901110004"))?.payment_status === "paid");
const forgedPay = await fetch(`${BASE}/api/payments/octo/start/${cardOrder?.number}.AAAAAAAAAAAA`, { redirect: "manual" });
check("Octobank: a forged pay link is a 404", forgedPay.status === 404, `status ${forgedPay.status}`);
const hook = await fetch(`${BASE}/api/payments/octo/notify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shop_transaction_id: "GV-000001-aaaaaaaaaa", status: "succeeded" }) });
check("Octobank: a callback about an unknown payment changes nothing", hook.status === 200, `status ${hook.status}`);

/* ---------- 6. admin: wall, setup, 2FA, roles, audit ---------- */

const anon = await fetch(`${BASE}/admin/orders`, { redirect: "manual" });
const anonBody = await anon.text();
check("anonymous /admin/orders is sent to the login", anon.status === 307 && (anon.headers.get("location") ?? "").includes("/admin/login"), `status ${anon.status}`);
check("anonymous admin response carries no customer data", !anonBody.includes("901110001") && !anonBody.includes("E2E Mijoz"));

const admin = await page();
await admin.goto(`${BASE}/admin/setup`, { waitUntil: "networkidle" });
await admin.fill('input[name="token"]', SETUP);
await admin.fill('input[name="name"]', OWNER.name);
await admin.fill('input[name="email"]', OWNER.email);
await admin.fill('input[name="password"]', OWNER.password);
await admin.click('button[type="submit"]');
await admin.waitForURL((u) => !u.pathname.startsWith("/admin/setup"), { timeout: 20000 }).catch(() => {});
check("first admin is created as owner", (await sql`select role from admin_users where email = ${OWNER.email}`)[0]?.role === "owner");

// Two-factor sign-in: enrol with the secret the page shows, then sign in again with a code.
await admin.goto(`${BASE}/admin/security`, { waitUntil: "networkidle" });
await admin.getByRole("button", { name: /ikki bosqichli kirishni sozlash/i }).click();
await admin.waitForURL(/setup=1/, { timeout: 20000 });
const secret = (await admin.locator("code").first().innerText()).replace(/\s/g, "");
check("security page shows a QR code and the key", (await admin.locator('img[alt*="QR"]').count()) === 1 && /^[A-Z2-7]{32}$/.test(secret), secret);
await admin.fill('input[name="code"]', totp(secret));
await admin.getByRole("button", { name: /tasdiqlash va yoqish/i }).click();
await admin.locator("ul.font-mono li").first().waitFor({ timeout: 15000 }).catch(() => {});
const codes = await admin.locator("ul.font-mono li").allInnerTexts();
check("enrolment shows ten recovery codes", codes.filter((c) => /^[a-z2-9]{5}-[a-z2-9]{5}$/.test(c.trim())).length === 10, codes.join(","));
await admin.context().close();

// The next code window, so the enrolment code is not replayed.
const nextCode = () => totp(secret, Date.now() + 30_000);
const owner = await page();
await owner.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
await owner.fill('input[name="email"]', OWNER.email);
await owner.fill('input[name="password"]', OWNER.password);
await owner.click('button[type="submit"]');
await owner.waitForURL(/\/admin\/login\/verify/, { timeout: 20000 }).catch(() => {});
check("password alone stops at the code step", owner.url().includes("/admin/login/verify"), owner.url());
const half = await owner.context().cookies();
const pending = half.find((c) => c.name === "govita_admin_2fa");
const noSession = !half.some((c) => c.name === "govita_admin");
check("no session before the code", Boolean(pending) && noSession);
await owner.fill('input[name="code"]', "000000");
await owner.click('button[type="submit"]');
await owner.waitForTimeout(1000);
check("a wrong code is refused", owner.url().includes("/admin/login/verify"));
await owner.fill('input[name="code"]', nextCode());
await owner.click('button[type="submit"]');
await owner.waitForURL((u) => !u.pathname.startsWith("/admin/login"), { timeout: 20000 }).catch(() => {});
check("the code completes the sign-in", !owner.url().includes("/admin/login"), owner.url());

// A tab older than the last deploy: the server does not know its action. The form says so and keeps what was typed.
// Then a save that works: a select keeps the chosen option instead of falling back to the one the page loaded with.
await owner.goto(`${BASE}/admin/integrations`, { waitUntil: "networkidle" });
const bts = owner.locator("form").filter({ has: owner.locator('[name="senderName"]') });
const staleAction = (route) => {
  const headers = route.request().headers();
  if (headers["next-action"]) headers["next-action"] = `7f${"0".repeat(40)}`;
  return route.continue({ headers });
};
await bts.locator('[name="senderName"]').fill("E2E Ombor");
await bts.locator('[name="scope"]').selectOption("all");
await owner.route("**/admin/integrations", staleAction);
await bts.getByRole("button", { name: "Saqlash" }).click();
await bts.getByText("Sayt yangilandi").waitFor({ timeout: 15000 }).catch(() => {});
check(
  "a stale admin tab says so and keeps what was typed",
  (await bts.getByText("Sayt yangilandi").count()) === 1 && (await bts.locator('[name="senderName"]').inputValue()) === "E2E Ombor",
);
await owner.unroute("**/admin/integrations", staleAction);
await bts.getByRole("button", { name: "Saqlash" }).click();
await bts.getByText("Saqlandi").waitFor({ timeout: 15000 }).catch(() => {});
check("a saved select keeps the chosen option", (await bts.locator('[name="scope"]').inputValue()) === "all");

// Octobank: the owner sends the money back from the order page.
if (cardOrder) {
  if (payOrder) {
    await owner.goto(`${BASE}/admin/orders/${payOrder.number}`, { waitUntil: "networkidle" });
    const receipt = owner.getByRole("link", { name: "Fiskal chekni koʻrish" });
    check("the panel opens the paid order's fiscal receipt", (await receipt.count()) === 1 && (await receipt.getAttribute("href")) === RECEIPT_LINK, await receipt.getAttribute("href").catch(() => "no link"));
  }
  await owner.goto(`${BASE}/admin/orders/${cardOrder.number}`, { waitUntil: "networkidle" });
  const refund = owner.locator("form").filter({ has: owner.locator('[name="sure"]') });
  await refund.locator('[name="sure"]').check();
  await refund.getByRole("button", { name: "Pulni qaytarish" }).click();
  await owner.waitForTimeout(2500);
  check("Octobank: the refund returns the whole sum and marks the order", (await latestOrder("901110004"))?.payment_status === "refunded" && [...bank.payments.values()][0]?.refunded === cardOrder.total);
}

// Yandex Delivery in Tashkent: the owner switches it on, checks the price, and the order page calls and follows the courier.
{
  await owner.goto(`${BASE}/admin/integrations`, { waitUntil: "networkidle" });
  const form = owner.locator("form").filter({ has: owner.locator('[name="taxiClass"]') });
  await form.locator('[name="token"]').fill("e2e-yandex-token");
  await form.locator('[name="address"]').fill("Toshkent, E2E koʻchasi, 1");
  await form.locator('[name="point"]').fill("41.311081, 69.240562");
  await form.locator('[name="enabled"]').check();
  await form.getByRole("button", { name: "Saqlash" }).click();
  await form.getByText("Yandex yoqildi").waitFor({ timeout: 15000 }).catch(() => {});
  check("Yandex: saved, switched on, the token encrypted", (await form.getByText("Yandex yoqildi").count()) === 1 && !JSON.stringify(await sql`select * from integration_settings`).includes("e2e-yandex-token"));
  await owner.getByRole("button", { name: "Narxni soʻrab tekshirish" }).click();
  await owner.getByText("Yandex javob berdi").waitFor({ timeout: 15000 }).catch(() => {});
  check("Yandex: the connection check shows a price and calls nobody", (await owner.getByText("Yandex javob berdi").count()) === 1 && yandex.claims.size === 0);

  const delivery = { region: "tashkentCity", address: "Chilonzor, 1", method: "courier" };
  const [order] = await sql`
    insert into orders (status, total, payment_status, customer, delivery, items, totals, locale, payment)
    values ('confirmed', 98400, 'paid', ${sql.json({ name: "E2E Mijoz", phone: "+998901110005" })}, ${sql.json(delivery)},
      ${sql.json([{ productId: "x", slug: "x", name: "E2E mahsulot", quantity: 1, unitPrice: 98400 }])}, ${sql.json({ subtotal: 98400, total: 98400 })}, 'uz', ${sql.json({ method: "online", provider: "payme" })})
    returning number`;
  await owner.goto(`${BASE}/admin/orders/${order.number}`, { waitUntil: "networkidle" });
  const call = owner.locator("form").filter({ has: owner.locator('[name="point"]') });
  await call.locator('[name="point"]').fill("41.281234, 69.201234");
  await call.getByRole("button", { name: "Kuryerni hozir chaqirish" }).click();
  const state = async () => (await sql`select state, price, tracking_url from yandex_deliveries where order_number = ${order.number}`)[0];
  for (let i = 0; i < 30 && (await state())?.state !== "active"; i++) await owner.waitForTimeout(500);
  const claim = [...yandex.claims.values()][0];
  check("Yandex: the button prices the order and calls the courier", (await state())?.state === "active" && (await state())?.price === 20160 && yandex.calls.filter((c) => c.path === "claims/accept").length === 1);
  check("Yandex: the courier gets the number, not the products", claim?.body.items?.[0]?.title.includes(order.number) && !JSON.stringify(claim.body).includes("E2E mahsulot"));
  const refresh = async (status) => {
    yandex.move(status);
    await owner.goto(`${BASE}/admin/orders/${order.number}`, { waitUntil: "networkidle" });
    await owner.getByRole("button", { name: "Holatni yangilash" }).last().click();
    await owner.waitForTimeout(2000);
  };
  await refresh("performer_found");
  check("Yandex: the courier and the map link are on the order", (await owner.content()).includes("E2E Kuryer") && Boolean((await state())?.tracking_url));
  await refresh("pickuped");
  check("Yandex: picked up — the order is on its way", (await sql`select status from orders where number = ${order.number}`)[0].status === "shipped");
  await refresh("delivered_finish");
  check("Yandex: delivered — the order is closed", (await sql`select status from orders where number = ${order.number}`)[0].status === "delivered");
}

// A courier order from the live place, and the operator's correction of an address BTS cannot read.
{
  await placeOrder({ phone: "+998901110009", pay: "cod", locate: true });
  const located = await latestOrder("901110009");
  const delivery = async () => (await sql`select delivery from orders where number = ${located?.number ?? ""}`)[0]?.delivery;
  const first = await delivery();
  check("order: the live district, street and pin are on it", first?.region === "tashkentCity" && first?.district === "yangihayot" && first?.address === "Yangihayot, Yangi koʻcha, 8" && first?.location?.lat === 41.2, JSON.stringify(first));

  await sql`update orders set delivery = delivery || ${sql.json({ region: "tashkent", district: "Dushanbe", street: "Old Street 1, Apt 2", address: "Dushanbe, Old Street 1, Apt 2" })} where number = ${located.number}`;
  await owner.goto(`${BASE}/admin/orders/${located.number}`, { waitUntil: "networkidle" });
  const form = owner.locator("form").filter({ has: owner.locator('select[name="district"]') });
  await form.locator('select[name="region"]').selectOption("tashkentCity");
  await form.locator('select[name="district"]').selectOption("chilonzor");
  await form.locator('input[name="street"]').fill("Bunyodkor, 12");
  await form.getByRole("button", { name: "Manzilni saqlash" }).click();
  await form.getByText("Manzil saqlandi.").waitFor({ timeout: 15000 }).catch(() => {});
  const fixed = await delivery();
  check("admin: a wrong address is corrected on the order page, the pin stays", (await form.getByText("Manzil saqlandi.").count()) === 1 && fixed.region === "tashkentCity" && fixed.district === "chilonzor" && fixed.address === "Chilonzor, Bunyodkor, 12" && Boolean(fixed.location), JSON.stringify(fixed));
}

// The orders board: an unpaid online order is red, cannot be confirmed, is reminded once, and may turn into a cash one.
{
  const insert = async (phone, paymentStatus) => (await sql`
    insert into orders (status, total, payment_status, customer, delivery, items, totals, locale, payment)
    values ('new', 98400, ${paymentStatus}, ${sql.json({ name: "E2E Doska", phone })}, ${sql.json({ region: "samarkand", address: "E2E, 1", method: "courier" })},
      ${sql.json([{ productId: "x", slug: "x", name: "E2E mahsulot", quantity: 1, unitPrice: 98400 }])}, ${sql.json({ subtotal: 98400, total: 98400 })}, 'uz', ${sql.json({ method: "online", provider: "payme" })})
    returning id, number`)[0];
  const row = async (o) => (await sql`select status, payment, payment_reminders, payment_reminded_via from orders where id = ${o.id}`)[0];
  const debt = await insert("+998901110006", "pending");
  const paid = await insert("+998901110007", "paid");
  await sql`insert into visitors (id, phone9, name, cart_value, cart_items, cart_at) values (gen_random_uuid(), '901110008', 'E2E Savat', 50000, ${sql.json([{ slug: "x", name: "E2E savatdagi", quantity: 1, price: 50000 }])}, now())`;
  await sql`insert into telegram_links (chat_id, phone, name) values (777000111, '998901110006', 'E2E') on conflict do nothing`;

  const card = (o) => owner.locator(`article[aria-label="${o.number}"]`);
  await owner.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle" });
  check("board: the unpaid order stands in «Toʻlanmadi», without a confirm button",
    (await owner.locator("#stage-unpaid").locator(card(debt)).count()) === 1 && (await card(debt).getByText("Toʻlanmadi").count()) === 1 && (await card(debt).getByRole("button", { name: "Tasdiqlash" }).count()) === 0);
  check("board: the paid order is new, marked paid and may be confirmed",
    (await owner.locator("#stage-new").locator(card(paid)).count()) === 1 && (await card(paid).getByText("Toʻlandi").count()) === 1 && (await card(paid).getByRole("button", { name: "Tasdiqlash" }).count()) === 1);
  check("board: a known phone with a left cart is in the first column", (await owner.locator("#stage-leads").getByText("E2E Savat", { exact: true }).count()) === 1);

  await card(debt).getByRole("button", { name: "Toʻlovni eslatish" }).click();
  for (let i = 0; i < 20 && !(await row(debt)).payment_reminded_via; i++) await owner.waitForTimeout(300);
  const jobs = await sql`select payload from bot_jobs where dedupe_key = ${`order:${debt.id}:pay-reminder:1`}`;
  check("board: one click sends the reminder to Telegram with the pay link and the phone",
    (await row(debt)).payment_reminded_via === "telegram" && jobs.length === 1 && jobs[0].payload.text.includes(debt.number) && jobs[0].payload.text.includes("+998 71 200 70 80") && jobs[0].payload.buttons[0][0].url.includes(`/track/${debt.number}.`));

  await owner.goto(`${BASE}/admin/orders/${debt.number}`, { waitUntil: "networkidle" });
  const edit = owner.locator("form").filter({ has: owner.locator('[name="adminNote"]') });
  await edit.locator('[name="status"]').selectOption("confirmed");
  await edit.getByRole("button", { name: "Saqlash" }).click();
  await edit.getByText("Pul hali toʻlanmagan").waitFor({ timeout: 15000 }).catch(() => {});
  check("guard: the status form does not confirm an unpaid order either", (await edit.getByText("Pul hali toʻlanmagan").count()) === 1 && (await row(debt)).status === "new");

  await owner.getByText("Mijoz naqd toʻlamoqchi").click();
  await owner.locator('[name="agreed"]').check();
  await owner.getByRole("button", { name: "Naqd toʻlovga oʻtkazish" }).click();
  for (let i = 0; i < 20 && (await row(debt)).payment.method !== "cod"; i++) await owner.waitForTimeout(300);
  await owner.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle" });
  await owner.locator("#stage-new").locator(card(debt)).getByRole("button", { name: "Tasdiqlash" }).click();
  for (let i = 0; i < 20 && (await row(debt)).status !== "confirmed"; i++) await owner.waitForTimeout(300);
  await owner.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle" });
  check("board: agreed on cash, confirmed, and the card says who did it",
    (await row(debt)).status === "confirmed" && (await owner.locator("#stage-confirmed").locator(card(debt)).getByText("Menejer: E2E Owner").count()) === 1);
}

// The owner adds an operator; the operator cannot open owner pages.
await owner.goto(`${BASE}/admin/users`, { waitUntil: "networkidle" });
const add = owner.locator("form", { has: owner.locator('input[name="password"]') }).last();
await add.locator('input[name="name"]').fill(OPERATOR.name);
await add.locator('input[name="email"]').fill(OPERATOR.email);
await add.locator('input[name="password"]').fill(OPERATOR.password);
await add.locator('select[name="role"]').selectOption("operator");
await add.locator('button[type="submit"]').click();
await owner.waitForTimeout(1500);
check("operator is added", (await sql`select role from admin_users where email = ${OPERATOR.email}`)[0]?.role === "operator");
await owner.context().close();

const op = await page();
await signIn(op, OPERATOR);
await op.goto(`${BASE}/admin/integrations`, { waitUntil: "networkidle" });
check("operator is turned away from integrations", !op.url().endsWith("/admin/integrations") && (await op.content()).includes("rolingiz uchun yopiq"), op.url());
await op.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle" });
check("operator works the orders", op.url().endsWith("/admin/orders") && (await op.content()).includes(cashOrder?.number ?? "∅"));
// A customer wrote to the club bot: the operator sees the conversation and answers with a ready text.
{
  const chat = 7700000001;
  const [ticket] = await sql`insert into bot_tickets (chat_id, category, text, waiting_since) values (${chat}, 'operator', 'E2E qachon keladi', now()) returning id`;
  await sql`insert into bot_messages (chat_id, ticket_id, direction, text) values (${chat}, ${ticket.id}, 'in', 'E2E qachon keladi'), (${chat}, ${ticket.id}, 'in', 'E2E ikkinchi xabar')`;
  await op.goto(`${BASE}/admin/bot/tickets`, { waitUntil: "networkidle" });
  await op.locator(`a[href="/admin/bot/tickets/${ticket.id}"]`).click();
  await op.getByText("E2E ikkinchi xabar").waitFor();
  await op.getByRole("button", { name: "Bugun joʻnatamiz" }).click();
  await op.getByRole("button", { name: "Javob yuborish" }).click();
  await op.getByText("Javob navbatga qoʻyildi").waitFor();
  const jobs = await sql`select payload from bot_jobs where chat_id = ${chat}`;
  check("support: the operator's answer is queued for the bot once", jobs.length === 1 && jobs[0].payload.text.includes("отправим сегодня"), JSON.stringify(jobs));
  check("support: the question no longer waits", (await sql`select status from bot_tickets where id = ${ticket.id}`)[0].status === "answered");
}
// A doctor's QR card: the scan is counted and remembered in the browser; the operator writes the name at hand-over.
{
  const [card] = await sql`select number, code from doctor_qrs where number = 7`;
  const scan = await fetch(`${BASE}/d/${card.code}`, { redirect: "manual" });
  const target = new URL(scan.headers.get("location") ?? BASE);
  const patient = await page(390);
  await patient.goto(`${BASE}${target.pathname}${target.search}`, { waitUntil: "networkidle" });
  await patient.goto(`${BASE}/uz/products?utm_source=instagram`, { waitUntil: "networkidle" });
  const kept = await patient.evaluate(() => JSON.parse(localStorage.getItem("govita-attribution") ?? "{}"));
  check("doctor QR: a later ad does not take the patient from the doctor", kept.doctor?.code === card.code && kept.last?.utmSource === "instagram", JSON.stringify(kept));
  await patient.context().close();
  await op.goto(`${BASE}/admin/doctors`, { waitUntil: "networkidle" });
  await op.locator('select[name="number"]').selectOption("7");
  await op.locator('input[name="name"]').fill("E2E Doktor");
  await op.getByRole("button", { name: "Saqlash" }).click();
  await op.getByText("№07 — E2E Doktor. Saqlandi.").waitFor();
  const [saved] = await sql`select name, scans, assigned_by from doctor_qrs where number = 7`;
  check("doctor QR: the operator writes the doctor on the card at hand-over", saved.name === "E2E Doktor" && saved.scans === 1 && Boolean(saved.assigned_by), JSON.stringify(saved));
}
const keys = await fetch(`${BASE}/admin/users`, { headers: { cookie: (await op.context().cookies()).map((c) => `${c.name}=${c.value}`).join("; ") }, redirect: "manual" });
check("operator gets no admin list", keys.status !== 200 || !(await keys.text()).includes(OWNER.email));
await op.context().close();

const audit = await sql`select action from admin_audit_log`;
const actions = new Set(audit.map((r) => r.action));
check("audit log records sign-in, 2FA and the new admin", ["login", "account.2fa_on", "admin.add"].every((a) => actions.has(a)), [...actions].join(","));

await browser.close();
bank.close();
yandex.close();
await sql.end();
process.exit(summary() ? 0 : 1);
