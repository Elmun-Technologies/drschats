import "server-only";

import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { getRuntimeIntegrationSettings } from "@/lib/integrations/settings";
import { readPublicSettings, savePublicSettings } from "@/lib/integrations/site-settings";
import { afterProductChange } from "@/lib/notify/waitlist";
import type { OrderRequest } from "@/lib/shopflow/types";
import {
  ONEC_CONFIG_KEY,
  ONEC_COOKIE,
  ONEC_FILE_LIMIT,
  ONEC_MAX_FILE,
  ONEC_TOKEN_TTL_MS,
  basicAuthOk,
  decodeXml,
  fileKind,
  issueToken,
  offersByItem,
  ordersXml,
  parseCommerceML,
  parseOnecConfig,
  retailPrice,
  siteStock,
  tokenOk,
  type ExportOrder,
  type OnecConfig,
} from "./protocol";

/*
  The 1C exchange endpoint (/api/1c/exchange), database side. 1C drives it;
  every answer is plain text ("success", "failure\n<reason>", "progress") or,
  for sale/query, the orders XML. Each step is written to onec_exchange_log.
*/

type Db = ReturnType<typeof getDb>;
type Row = Record<string, unknown>;

export async function readOnecConfig(): Promise<OnecConfig> {
  return parseOnecConfig((await readPublicSettings())[ONEC_CONFIG_KEY]);
}

export async function saveOnecConfig(config: OnecConfig, adminUserId: number): Promise<void> {
  await savePublicSettings({ [ONEC_CONFIG_KEY]: JSON.stringify(config) }, adminUserId);
}

const plain = (body: string, headers: Record<string, string> = {}) =>
  new Response(body, { status: 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...headers } });
const failure = (reason: string) => plain(`failure\n${reason}`);

async function log(entry: { type: string; mode: string; filename?: string | null; ok: boolean; message?: string; stats?: Record<string, number | string> }) {
  try {
    await getDb().execute(sql`
      insert into onec_exchange_log (type, mode, filename, ok, message, stats)
      values (${entry.type}, ${entry.mode}, ${entry.filename ?? null}, ${entry.ok}, ${entry.message?.slice(0, 500) ?? null},
              ${entry.stats ? JSON.stringify(entry.stats) : null}::jsonb)`);
  } catch (err) {
    console.error("[1c] log failed:", (err as Error).message);
  }
}

function cookieValue(request: Request, name: string): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

/** Files of one exchange live under the session they were uploaded in. */
const sessionKey = (token: string | null) => (token ? createHash("sha256").update(token).digest("hex").slice(0, 32) : "basic");

export interface ExchangeContext {
  now?: Date;
  ip?: string;
}

export async function handleExchange(request: Request, ctx: ExchangeContext = {}): Promise<Response> {
  const now = ctx.now ?? new Date();
  const url = new URL(request.url);
  const type = url.searchParams.get("type") ?? "";
  const mode = url.searchParams.get("mode") ?? "";
  const filename = url.searchParams.get("filename");

  const [config, settings] = await Promise.all([readOnecConfig(), getRuntimeIntegrationSettings()]);
  const { login, password } = settings.onec;
  if (!config.enabled || !login || !password) return failure("1C integratsiyasi saytda o'chiq (/admin/integrations)");
  if (type !== "catalog" && type !== "sale") return failure(`noma'lum type: ${type.slice(0, 20)}`);

  if (mode === "checkauth") {
    if (!basicAuthOk(request.headers.get("authorization"), login, password)) {
      await log({ type, mode, ok: false, message: `login yoki parol noto'g'ri${ctx.ip ? ` (${ctx.ip})` : ""}` });
      return failure("login yoki parol noto'g'ri");
    }
    const token = issueToken(password, now.getTime());
    await log({ type, mode, ok: true });
    // 1C reads the cookie from the body and sends it back itself; the header is for every other HTTP client.
    return plain(`success\n${ONEC_COOKIE}\n${token}\nsessid=${token}\ntimestamp=${Math.floor(now.getTime() / 1000)}`, {
      "set-cookie": `${ONEC_COOKIE}=${token}; Path=/api/1c; Max-Age=${Math.floor(ONEC_TOKEN_TTL_MS / 1000)}; HttpOnly; Secure; SameSite=Strict`,
    });
  }

  const token = cookieValue(request, ONEC_COOKIE) ?? url.searchParams.get("sessid");
  const authed = tokenOk(token, password, now.getTime()) || basicAuthOk(request.headers.get("authorization"), login, password);
  if (!authed) return failure("sessiya tugagan — qayta checkauth");
  const session = sessionKey(tokenOk(token, password, now.getTime()) ? token : null);
  const db = getDb();

  try {
    switch (mode) {
      case "init": {
        // A new exchange starts clean; files older than a day are left from broken runs.
        await db.execute(sql`delete from onec_files where session = ${session} or created_at < now() - interval '1 day'`);
        return plain(`zip=no\nfile_limit=${ONEC_FILE_LIMIT}\nsessid=${token ?? ""}\nversion=2.08`);
      }
      case "file": {
        if (!filename) return failure("filename yo'q");
        const kind = fileKind(filename);
        if (kind === "bad") return failure("fayl nomi noto'g'ri");
        const chunk = new Uint8Array(await request.arrayBuffer());
        if (kind === "image") return plain("success");
        if (type === "sale") {
          // 1C's own changes to orders: logged for now; statuses stay with the site and BTS.
          const parsed = decodeXml(chunk);
          const documents = (parsed.match(/<Документ>/g) ?? []).length;
          await log({ type, mode, filename, ok: true, message: "1C buyurtma o'zgarishlari qabul qilindi (hozircha faqat jurnal)", stats: { documents } });
          return plain("success");
        }
        const rows = (await db.execute(sql`
          insert into onec_files (session, filename, content) values (${session}, ${filename}, ${Buffer.from(chunk)})
          on conflict (session, filename) do update set content = onec_files.content || excluded.content
          returning length(content) as size`)) as unknown as { size: number | string }[];
        if (Number(rows[0]?.size ?? 0) > ONEC_MAX_FILE) {
          await db.execute(sql`delete from onec_files where session = ${session} and filename = ${filename}`);
          return failure("fayl juda katta");
        }
        return plain("success");
      }
      case "import": {
        if (type !== "catalog" || !filename) return plain("success");
        if (fileKind(filename) !== "xml") return plain("success");
        const [file] = (await db.execute(sql`
          select content from onec_files where session = ${session} and filename = ${filename}`)) as unknown as { content: Buffer }[];
        if (!file) {
          await log({ type, mode, filename, ok: false, message: "fayl topilmadi (file bosqichi o'tmagan)" });
          return failure(`fayl topilmadi: ${filename}`);
        }
        const stats = await importCatalog(db, decodeXml(new Uint8Array(file.content)), config);
        await db.execute(sql`delete from onec_files where session = ${session} and filename = ${filename}`);
        await log({ type, mode, filename, ok: true, stats });
        return plain("success");
      }
      case "query": {
        if (type !== "sale") return plain("success");
        const orders = config.exportOrders ? await ordersToExport(db, config) : [];
        if (orders.length) {
          await db.execute(sql`
            update orders set onec_sent_at = ${now.toISOString()}::timestamptz
            where number in (${sql.join(orders.map((o) => sql`${o.number}`), sql`, `)})`);
        }
        await log({ type, mode, ok: true, stats: { orders: orders.length } });
        return new Response(ordersXml(orders, config.currency, now), {
          status: 200,
          headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "no-store" },
        });
      }
      case "success": {
        if (type === "sale") {
          const rows = (await db.execute(sql`
            update orders set onec_exported_at = ${now.toISOString()}::timestamptz
            where onec_sent_at is not null and onec_exported_at is null
            returning number`)) as unknown as unknown[];
          await log({ type, mode, ok: true, stats: { confirmed: rows.length } });
        }
        return plain("success");
      }
      case "complete":
      case "deactivate":
        return plain("success");
      default:
        return failure(`noma'lum mode: ${mode.slice(0, 20)}`);
    }
  } catch (err) {
    console.error(`[1c] ${type}/${mode} failed:`, (err as Error).message);
    await log({ type, mode, filename, ok: false, message: (err as Error).message });
    return failure("saytda xato — /admin/onec jurnalini ko'ring");
  }
}

/** Units of site orders 1C has not taken yet, per product — still owed from 1C's count. */
async function pendingUnits(db: Db, config: OnecConfig): Promise<Map<string, number>> {
  const rows = (await db.execute(sql`
    select i->>'productId' as product_id, sum((i->>'quantity')::int) as units
    from orders o, jsonb_array_elements(o.items) i
    where o.onec_exported_at is null and o.status in ('new', 'confirmed')
      ${config.exportFrom ? sql`and o.created_at >= ${`${config.exportFrom}T00:00:00+05:00`}::timestamptz` : sql``}
    group by 1`)) as unknown as { product_id: string; units: string | number }[];
  return new Map(rows.map((r) => [r.product_id, Number(r.units)]));
}

export interface ImportStats extends Record<string, number> {
  items: number;
  offers: number;
  updated: number;
  unmapped: number;
}

async function importCatalog(db: Db, xml: string, config: OnecConfig): Promise<ImportStats> {
  const parsed = parseCommerceML(xml);
  const stats: ImportStats = { items: parsed.items.length, offers: parsed.offers.length, updated: 0, unmapped: 0 };

  for (const item of parsed.items) {
    await db.execute(sql`
      insert into onec_items (onec_id, name, article, barcode, unit, deleted, seen_at, updated_at)
      values (${item.id}, ${item.name}, ${item.article}, ${item.barcode}, ${item.unit}, ${item.deleted}, now(), now())
      on conflict (onec_id) do update set name = excluded.name, article = excluded.article, barcode = excluded.barcode,
        unit = excluded.unit, deleted = excluded.deleted, seen_at = now(), updated_at = now()`);
  }
  if (parsed.offers.length === 0) return stats;

  const known = new Set(
    ((await db.execute(sql`select onec_id from onec_items`)) as unknown as { onec_id: string }[]).map((r) => r.onec_id),
  );
  const byItem = offersByItem(parsed.offers, known);
  const pending = config.subtractPending ? await pendingUnits(db, config) : new Map<string, number>();
  const changed: { productId: string; before: { inStock: boolean; price: number }; after: { inStock: boolean; price: number } }[] = [];

  for (const [onecId, { quantity, offer }] of byItem) {
    const price = retailPrice(offer, parsed.priceTypes, config.priceType);
    const [item] = (await db.execute(sql`
      insert into onec_items (onec_id, name, quantity, price, seen_at, updated_at)
      values (${onecId}, ${offer.name}, ${quantity}, ${price}, now(), now())
      on conflict (onec_id) do update set
        quantity = coalesce(excluded.quantity, onec_items.quantity),
        price = coalesce(excluded.price, onec_items.price),
        name = case when onec_items.name = '' then excluded.name else onec_items.name end,
        seen_at = now(), updated_at = now()
      returning product_id`)) as unknown as { product_id: string | null }[];
    const productId = item?.product_id;
    if (!productId) {
      stats.unmapped += 1;
      continue;
    }
    const result = await applyToProduct(db, productId, {
      quantity: quantity == null ? null : siteStock(quantity, pending.get(productId) ?? 0, config.subtractPending),
      price: config.priceFrom1c && price && price > 0 ? price : null,
    });
    if (result) {
      stats.updated += 1;
      changed.push({ productId, ...result });
    }
  }
  for (const c of changed) await afterProductChange(c.productId, c.before, c.after).catch(() => null);
  return stats;
}

/** Sets a mapped product's count (and price) from 1C in one locked write, with a stock movement. */
async function applyToProduct(
  db: Db,
  productId: string,
  next: { quantity: number | null; price: number | null },
): Promise<{ before: { inStock: boolean; price: number }; after: { inStock: boolean; price: number } } | null> {
  return db.transaction(async (tx) => {
    const [row] = (await tx.execute(sql`
      select in_stock, price, stock_qty from products where id = ${productId} for update`)) as unknown as Row[];
    if (!row) return null;
    const before = { inStock: Boolean(row.in_stock), price: Number(row.price) };
    const qtyBefore = row.stock_qty == null ? null : Number(row.stock_qty);
    const qty = next.quantity ?? qtyBefore;
    const price = next.price ?? before.price;
    const inStock = qty == null ? before.inStock : qty > 0;
    if (qty === qtyBefore && price === before.price && inStock === before.inStock) return null;
    await tx.execute(sql`
      update products set stock_qty = ${qty}, in_stock = ${inStock}, price = ${price}, updated_at = now() where id = ${productId}`);
    const delta = (qty ?? 0) - (qtyBefore ?? 0);
    if (qty != null && delta !== 0) {
      await tx.execute(sql`
        insert into stock_movements (product_id, delta, reason, admin_note) values (${productId}, ${delta}, 'import', '1C')`);
    }
    return { before, after: { inStock, price } };
  });
}

async function ordersToExport(db: Db, config: OnecConfig): Promise<ExportOrder[]> {
  const rows = (await db.execute(sql`
    select o.number, o.created_at, o.status, o.payment_status, o.payment, o.source, o.customer, o.delivery, o.items, o.totals, o.total
    from orders o
    where o.onec_exported_at is null and o.number is not null and o.status <> 'cancelled'
      ${config.exportFrom ? sql`and o.created_at >= ${`${config.exportFrom}T00:00:00+05:00`}::timestamptz` : sql``}
    order by o.created_at
    limit 200`)) as unknown as Row[];
  if (rows.length === 0) return [];
  const productIds = [...new Set(rows.flatMap((r) => (r.items as OrderRequest["items"]).map((i) => i.productId)))];
  const mapped = productIds.length
    ? ((await db.execute(sql`
        select product_id, onec_id from onec_items
        where product_id in (${sql.join(productIds.map((id) => sql`${id}`), sql`, `)})`)) as unknown as { product_id: string; onec_id: string }[])
    : [];
  const onecOf = new Map(mapped.map((m) => [m.product_id, m.onec_id]));
  return rows.map((r) => {
    const items = r.items as OrderRequest["items"];
    const totals = r.totals as OrderRequest["totals"];
    const payment = r.payment as OrderRequest["payment"] | null;
    const delivery = r.delivery as OrderRequest["delivery"];
    const customer = r.customer as OrderRequest["customer"];
    return {
      number: String(r.number),
      createdAt: new Date(r.created_at as string),
      status: String(r.status),
      paymentStatus: String(r.payment_status),
      paymentMethod: payment?.method ?? null,
      paymentProvider: payment?.provider ?? null,
      source: String(r.source),
      customer: { name: customer.name, phone: customer.phone, email: customer.email },
      delivery: { method: delivery.method, region: delivery.region, address: delivery.address, note: delivery.note, discreet: delivery.discreet },
      lines: items.map((i) => ({ onecId: onecOf.get(i.productId) ?? null, slug: i.slug, name: i.name, quantity: i.quantity, unitPrice: i.unitPrice })),
      shipping: Number(totals?.shipping ?? 0),
      total: Number(r.total),
    };
  });
}

/* ---------- admin ---------- */

export interface OnecItemRow {
  onecId: string;
  name: string;
  article: string;
  barcode: string;
  quantity: number | null;
  price: number | null;
  productId: string | null;
  deleted: boolean;
  seenAt: string;
}

export async function listOnecItems(): Promise<OnecItemRow[]> {
  const rows = (await getDb().execute(sql`
    select onec_id, name, article, barcode, quantity, price, product_id, deleted, seen_at
    from onec_items order by (product_id is not null), deleted, name limit 2000`)) as unknown as Row[];
  return rows.map((r) => ({
    onecId: String(r.onec_id),
    name: String(r.name ?? ""),
    article: String(r.article ?? ""),
    barcode: String(r.barcode ?? ""),
    quantity: r.quantity == null ? null : Number(r.quantity),
    price: r.price == null ? null : Number(r.price),
    productId: (r.product_id as string) ?? null,
    deleted: Boolean(r.deleted),
    seenAt: new Date(r.seen_at as string).toISOString(),
  }));
}

export async function exchangeLog(limit = 40) {
  return (await getDb().execute(sql`
    select id, at, type, mode, filename, ok, message, stats from onec_exchange_log order by at desc limit ${limit}`)) as unknown as {
    id: number; at: string; type: string; mode: string; filename: string | null; ok: boolean; message: string | null; stats: Record<string, number | string> | null;
  }[];
}

export async function exportCounts(config: OnecConfig): Promise<{ waiting: number; exported: number }> {
  const [r] = (await getDb().execute(sql`
    select count(*) filter (where onec_exported_at is null and status <> 'cancelled'
             ${config.exportFrom ? sql`and created_at >= ${`${config.exportFrom}T00:00:00+05:00`}::timestamptz` : sql``}) as waiting,
           count(*) filter (where onec_exported_at is not null) as exported
    from orders where number is not null`)) as unknown as { waiting: string; exported: string }[];
  return { waiting: Number(r?.waiting ?? 0), exported: Number(r?.exported ?? 0) };
}

/** Links a 1C item to a site product (or unlinks it with null). One product, one 1C item. */
export async function mapOnecItem(onecId: string, productId: string | null): Promise<void> {
  await getDb().transaction(async (tx) => {
    if (productId) await tx.execute(sql`update onec_items set product_id = null where product_id = ${productId} and onec_id <> ${onecId}`);
    await tx.execute(sql`update onec_items set product_id = ${productId}, updated_at = now() where onec_id = ${onecId}`);
  });
}

/** Mapping by the same name (case, spaces and apostrophes aside) for unmapped items and products. Returns how many. */
export async function autoMapByName(): Promise<number> {
  const norm = (column: string) => sql.raw(`lower(regexp_replace(${column}, '[\\s''ʻʼ‘’"«»().,-]+', '', 'g'))`);
  const rows = (await getDb().execute(sql`
    with p as (
      select p.id, ${norm("coalesce(p.content->'name'->>'ru', '')")} as ru, ${norm("coalesce(p.content->'name'->>'uz', '')")} as uz
      from products p
      where not exists (select 1 from onec_items m where m.product_id = p.id)
    ),
    pairs as (
      select distinct on (i.onec_id) i.onec_id, p.id as product_id
      from onec_items i join p on ${norm("i.name")} in (p.ru, p.uz)
      where i.product_id is null and i.name <> ''
      order by i.onec_id, p.id
    ),
    unique_pairs as (
      select distinct on (product_id) onec_id, product_id from pairs order by product_id, onec_id
    )
    update onec_items i set product_id = u.product_id, updated_at = now()
    from unique_pairs u where i.onec_id = u.onec_id
    returning i.onec_id`)) as unknown as unknown[];
  return rows.length;
}
